// backend/testSend.js
import dotenv from "dotenv";
dotenv.config();
import sendEmail from "./utils/sendEmail.js";

(async function test(){
  try{
    console.log("EMAIL_USER:", process.env.EMAIL_USER ? "set" : "NOT SET");
    await sendEmail(process.env.EMAIL_USER, "Test invoice - SuperMart", "<p>Test email body</p>");
    console.log("TEST SEND OK");
  }catch(e){
    console.error("TEST SEND FAILED:", e && e.message ? e.message : e);
  }
})();
