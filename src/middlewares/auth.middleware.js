const { jwtVerify } = require("../utils/jwt.util");
const userModel = require("../models/user.model");
const blacklistTokenModel= require("../models/tokenBlacklist.model")
async function authMiddleware(req, res, next) {
  const token = req.cookies.token || req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(404).json({
      message: "Token is missing",
      success: false,
    });
  }

  const istokenAlreadyBlacklist = await blacklistTokenModel.findOne({token:token})
  if(istokenAlreadyBlacklist){
    return res.status(401).json({
      message:"Your are unauthorized or suspicious"
    })
  }

  try {
    const decoded = jwtVerify(token);
    
    const user = await userModel.findById(decoded.id);
    
    req.user = user;
    next();
  } catch (error) {
    console.log(error);
    return res.status(401).json({
      message: "You are unauthorized",
      success: false,
    });
  }
}

async function authSystemUserMiddleware(req, res, next) {
  const token = req.cookies?.token || req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      message: "Your are unauthorized",
    });
  }
  try {
    const decoded = jwtVerify(token);
    const user = await userModel.findById(decoded.id).select("+systemUser")

     if (!user.systemUser) {
            return res.status(403).json({
                message: "Forbidden access, not a system user"
            })
        }
    req.user = user;
    next();
  } catch (error) {
    return res.status(400).json({
      message: error.message,
      success: false,
    });
  }
}

module.exports = { authMiddleware, authSystemUserMiddleware };
