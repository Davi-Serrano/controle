import bcrypt from "bcryptjs";

const pwd = process.argv[2];
if (!pwd) {
  console.error("Uso: npm run hash-password -- <senha>");
  process.exit(1);
}

const hash = bcrypt.hashSync(pwd, 10);
console.log("Cole no .env como EDIT_PASSWORD_HASH=");
console.log(hash);
