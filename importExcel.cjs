const XLSX = require("xlsx")
const Database = require("better-sqlite3")
const path = require("path")

const db = new Database(path.join(__dirname,"../pos.db"))

/* CREATE TABLE IF NOT EXISTS */

db.prepare(`
CREATE TABLE IF NOT EXISTS products (
id INTEGER PRIMARY KEY AUTOINCREMENT,
barcode TEXT UNIQUE,
name TEXT,
category TEXT,
vendor TEXT,
cost REAL,
price REAL,
hsn TEXT,
stock INTEGER,
unit TEXT,
image TEXT
)
`).run()

/* LOAD EXCEL */

const workbook = XLSX.readFile("products.xlsx")
const sheet = workbook.Sheets[workbook.SheetNames[0]]

const rows = XLSX.utils.sheet_to_json(sheet)

/* INSERT PRODUCTS */

const insert = db.prepare(`
INSERT INTO products
(barcode,name,category,vendor,cost,price,hsn,stock,unit,image)
VALUES (?,?,?,?,?,?,?,?,?,?)
`)

for(const r of rows){

insert.run(
r.barcode,
r.name,
r.category,
r.vendor,
r.cost,
r.price,
r.hsn,
r.stock,
r.unit,
r.image || ""
)

}

console.log("Products Imported:",rows.length)