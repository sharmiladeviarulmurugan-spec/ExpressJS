import {products} from "../utils/constants.mjs";
import {Router} from "express";
const router=Router();

router.get("/api/products",(req,res)=>{
        req.session.visited=true;
        console.log(req.session.id);
        const {query:{filter,value}}=req;
        console.log(filter,value);
       if(filter && value){
        res.send(products.filter((product)=>product[filter].toLowerCase().includes(value)));
       }
       res.send(products);
    });
    router.get("/api/products/:id",(req,res)=>{
        //console.log(req.params);
        const id=parseInt(req.params.id);
        if(isNaN(id)){
            return res.status(400).send({msg:"bad request,invalid id"})
        }
        const product=products.find((product)=>product.id===id);
        console.log(product);
        if(product){
            return res.send(product);
        }
        return res.status(404).send({msg:"product not found"});
    })

    export default router;