const express = require("express");
const authRoutes = require("./routes/auth.route")
const accountRoutes = require("./routes/account.route")
const cookieParser = require("cookie-parser");
const transactionRouter = require("./routes/transaction.routes");
const app= express();

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth",authRoutes);

app.use("/api/account",accountRoutes);
app.use("/api/transaction",transactionRouter);

module.exports=app;
