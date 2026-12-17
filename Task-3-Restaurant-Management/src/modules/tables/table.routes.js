import { Router } from "express";
import { z } from "zod";
import { RestaurantTable } from "./table.model.js";
import { authenticate, authorize } from "../../shared/middleware/auth.js";
const router=Router();
router.get("/",authenticate,async(req,res,next)=>{try{res.json({success:true,data:await RestaurantTable.find().sort({number:1}).lean()});}catch(e){next(e);}});
router.post("/",authenticate,authorize("admin"),async(req,res,next)=>{try{const body=z.object({number:z.string().min(1),capacity:z.number().int().positive()}).parse(req.body);const table=await RestaurantTable.create(body);res.status(201).json({success:true,data:table});}catch(e){next(e);}});
router.patch("/:id/status",authenticate,async(req,res,next)=>{try{const body=z.object({status:z.enum(["available","occupied","maintenance"])}).parse(req.body);const table=await RestaurantTable.findByIdAndUpdate(req.params.id,body,{new:true,runValidators:true});if(!table)return res.status(404).json({success:false,error:{code:"TABLE_NOT_FOUND",message:"Table not found."}});res.json({success:true,data:table});}catch(e){next(e);}});
export default router;
