import { gstRates } from "./gstRates"

export function getGSTFromPrice(price:number,hsn:string){

const rate=gstRates[hsn] || gstRates["default"]

const gstAmount = price - (price / (1 + rate/100))

return{

rate,
gstAmount,
basePrice:price-gstAmount

}

}
