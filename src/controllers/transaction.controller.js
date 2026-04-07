const accountModel = require("../models/account.model");
const transactionModel = require("../models/transaction.model");
const ledgerModel = require('../models/ledger.model');
const mongoose=require('mongoose');
const { sendTransactionEmail } = require("../services/email.service");


/**
 * - Create a new transaction
 * THE 10-STEP TRANSFER FLOW:
     * 1. Validate request
     * 2. Validate idempotency key
     * 3. Check account status
     * 4. Derive sender balance from ledger
     * 5. Create transaction (PENDING)
     * 6. Create DEBIT ledger entry
     * 7. Create CREDIT ledger entry
     * 8. Mark transaction COMPLETED
     * 9. Commit MongoDB session
     * 10. Send email notification
 */

async function createTransactionController(req, res) {
  try {
    console.log("  inside the  Create transaction controller")
    const { fromAccount, toAccount, amount, idemPotencyKey } = req.body;

    // 1. Basic validation
    if (!fromAccount || !toAccount || !amount || !idemPotencyKey) {
      return res.status(400).json({
        message: "All fields are required",
        status: false,
      });
    }

    if (amount <= 0) {
      return res.status(400).json({
        message: "Amount must be greater than 0",
      });
    }

    // 2. Fetch accounts
    const accounts = await accountModel.find({
      _id: { $in: [fromAccount, toAccount] },
    });

    if (accounts.length !== 2) {
      return res.status(400).json({
        message: "Invalid Account",
      });
    }

    const fromAcc = accounts.find(acc => acc._id.toString() === fromAccount);
    const toAcc = accounts.find(acc => acc._id.toString() === toAccount);

    // 3. Status check
    if (fromAcc.status !== "ACTIVE" || toAcc.status !== "ACTIVE") {
      return res.status(400).json({
        message: "Account is inactive or blocked",
      });
    }

    // 4. Idempotency check
    const existingTx = await transactionModel.findOne({ idemPotencyKey });

    if (existingTx) {
      if (existingTx.status === "PENDING") {
        return res.status(200).json({ message: "Transaction is pending" });
      }
      if (existingTx.status === "COMPLETED") {
        return res.status(200).json({
          message: "Transaction already completed",
          transaction: existingTx,
        });
      }
      if (existingTx.status === "FAILED") {
        return res.status(400).json({
          message: "Transaction failed earlier",
        });
      }
      if (existingTx.status === "REVERSED") {
        return res.status(400).json({
          message: "Transaction was reversed, try again",
        });
      }
    }

    // 5. Balance check
    const balance = await fromAcc.getBalance();

    if (balance < amount) {
      return res.status(400).json({
        message: `Insufficient balance. Available: ${balance}, Requested: ${amount}`,
      });
    }

    /**
     * Creating Transactions 
     * */ 
    const session = await mongoose.startSession();

try {
  session.startTransaction();

  const [transaction] = await transactionModel.create(
    [
      {
        fromAccount,
        toAccount,
        amount,
        idemPotencyKey,
        status: "PENDING",
      },
    ],
    { session }
  );
  // Debit ledger entry
  await ledgerModel.create(
    [
      {
        account: fromAccount,
        amount: amount,
        type: "DEBIT",
        transaction: transaction._id,
      },
    ],
    { session }
  );

    // wait 100 seconds
  await new Promise((resolve) => setTimeout(resolve, 15 * 1000));

  // Credit ledger entry
  await ledgerModel.create(
    [
      {
        account: toAccount,
        amount: amount,
        type: "CREDIT",
        transaction: transaction._id,
      },
    ],
    { session }
  );

  await transactionModel.findByIdAndUpdate({
    _id:transaction._id},
    {status:"COMPLETED"},
    {session})

  await session.commitTransaction();
  
  await sendTransactionEmail(req.user.email , req.user.name, amount, toAccount);
  res.status(201).json({
    message:"Transaction is completed",
    Transaction:transaction
  })

} catch (error) {
  await session.abortTransaction();
  return res.status(500).json({
    message:"Transaction is pending due to issue please try after some time"
  })
} finally {
  session.endSession();
}

  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
}

async function initialFundsTransaction(req,res){
  try {
    
    const {toAccount,amount,idemPotencyKey}= req.body;
 // 1. Basic validation
    if (!toAccount || !amount || !idemPotencyKey) {
      return res.status(400).json({
        message: "All fields are required",
        status: false,
      });
    }

    if (amount <= 0) {
      return res.status(400).json({
        message: "Amount must be greater than 0",
      });
    }

    // 2. Fetch accounts
    const toUserAccount = await accountModel.findById({
      _id: toAccount
    });

    if (!toUserAccount) {
      return res.status(400).json({
        message: "Invalid receiver Account or not found",
      });
    }
    
    const FromUserAccount= await accountModel.findOne({
      user:req.user._id
    })

    if(!FromUserAccount){
      return res.status(401).json({
        message:"Invalid Sender Account or not found"
      })
    }

    const session = await mongoose.startSession();
    try {
      session.startTransaction();
      
      const [transaction] = await transactionModel.create([{
        fromAccount:FromUserAccount._id,
        toAccount,  
        amount,
        idemPotencyKey,
        status:"PENDING"
      }],{session})

      // debit ledger entry 
      await ledgerModel.create([{
        account:FromUserAccount._id,
        type:"DEBIT",
        amount,
        transaction:transaction._id
      }],{session})


      // CREDIT ledger entry 
      await ledgerModel.create([{
        account:toAccount,
        type:"CREDIT",
        amount,
        transaction:transaction._id
      }],{session})

      transaction.status="COMPLETED"
      await transaction.save({session});

    await session.commitTransaction();

        return res.status(201).json({
      message:"Initial Fund Transaction has been done",
      Transaction:transaction
    })

    } catch (error) {
     await session.abortTransaction();
      return res.status(500).json({
        message:error.message,
        success:false
      })
    }
    finally{
      session.endSession();
    }

  } catch (error) {
         return res.status(500).json({
        message:error.message,
        success:false
      })
  }
    
    
}

module.exports = { createTransactionController ,initialFundsTransaction};