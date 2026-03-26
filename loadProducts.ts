import * as XLSX from "xlsx"

export function loadProductsFromExcel(file:File){

return new Promise((resolve)=>{

const reader=new FileReader()

reader.onload=(e)=>{

const data=e.target?.result

const workbook=XLSX.read(data,{type:"binary"})

const sheet=workbook.Sheets[workbook.SheetNames[0]]

const json=XLSX.utils.sheet_to_json(sheet)

resolve(json)

}

reader.readAsBinaryString(file)

})

}
