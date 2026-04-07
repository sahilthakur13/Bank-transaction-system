const express = require("express");

const router = express.Router();

const authMiddleware =require("../middlewares/auth.middleware");
const accountController = require("../controllers/account.controller")

router.post("/",authMiddleware.authMiddleware,accountController.accountCreate)
router.get("/",authMiddleware.authMiddleware,accountController.getUserAccount);
router.get("/balance/:accountId",authMiddleware.authMiddleware,accountController.getAccountBalance);

module.exports=router;