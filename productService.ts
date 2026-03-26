

export function getProducts(){

return db.prepare("SELECT * FROM products").all()

}

export function addProduct(product:any){

db.prepare(`INSERT INTO products
(barcode,name,category,vendor,cost,price,hsn,stock,unit,image)
VALUES (?,?,?,?,?,?,?,?,?,?)`).run(

product.barcode,
product.name,
product.category,
product.vendor,
product.cost,
product.price,
product.hsn,
product.stock,
product.unit,
product.image

)

}

export function updateProductImage(barcode:string,imagePath:string){

db.prepare(`UPDATE products SET image=? WHERE barcode=?`).run(imagePath,barcode)

}
export function getProductByBarcode(barcode:string){

return db.prepare(`
SELECT * FROM products WHERE barcode=?
`).get(barcode)

}

export function updateStock(productId:number,qty:number){

db.prepare(`
UPDATE products
SET stock = stock - ?
WHERE id = ?
`).run(qty,productId)

}

export function increaseStock(barcode:string,qty:number){

db.prepare(`
UPDATE products
SET stock = stock + ?
WHERE barcode = ?
`).run(qty,barcode)

}

export function searchProducts(keyword:string){

return db.prepare(`
SELECT * FROM products
WHERE name LIKE ?
`).all(`%${keyword}%`)

}