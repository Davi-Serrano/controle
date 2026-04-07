/**
 * Gera hash bcrypt + linha pronta para .env (Base64, sem $ no arquivo).
 * Uso: node scripts/b64-hash.js [senha]
 */
const bcrypt = require("bcryptjs");
const pwd = process.argv[2] || "123";
const h = bcrypt.hashSync(pwd, 10);
const b64 = Buffer.from(h, "utf8").toString("base64");
console.log("Senha usada:", pwd);
console.log("Cole no .env:");
console.log("EDIT_PASSWORD_HASH_B64=" + b64);
console.log("Teste compare:", bcrypt.compareSync(pwd, h));
