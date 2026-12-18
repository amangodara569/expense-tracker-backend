import Category ,{type CategoryDocument } from "../models/category.model";
import CategoryModel from "../models/category.model";
import {ServiceError} from "./service.error";
import { ExpenseModel } from "../models/expense.model";

//input shape required when creating a new category
export interface CreateCategoryInput{
    name:string,
    description:string
}

export type UpdateCategoryInput = Partial<CreateCategoryInput>;

//create a new category
export async function createCategory(
    input:CreateCategoryInput
):Promise<CategoryDocument>{
    // Trim and check for duplicate names only when a non-empty string was supplied;
  // missing names fall through to Category.create() so Mongoose raises a ValidationError (400).
  if(typeof input.name === "string" && input.name.trim() !== ""){
    const trimmedName = input.name.trim();
    const existingCategory = await CategoryModel.findOne({ name: trimmedName });
    if(existingCategory){
        throw new ServiceError(`Category with name "${trimmedName}" already exists`,409);
        
    }
  }
  return await CategoryModel.create(input);
}

//get all category

export async function getAllCategory():Promise<CategoryDocument[]>{
    return Category.find().sort({name: 1});
}

//get category by id

export async function getCategoryById(
    id: string
):Promise<CategoryDocument | null >{
    return Category.findById(id);
}

//update category by id
export async function updateCategory(
    id: string,
    updates: UpdateCategoryInput
):Promise<CategoryDocument | null>{
    //check existance first
    const isExistingCategory = await Category.findById(id);
    if(!isExistingCategory){
        throw new ServiceError(`Category with id "${id}" not found`,404);
    }
     // Only copy fields that were actually provided so unprovided fields are not overwritten.
     const allowedUpdates: UpdateCategoryInput = {};
    
    if(updates.name !== undefined){
        const trimmedName = typeof updates.name === 'string' ? updates.name.trim() : updates.name;
        if(typeof trimmedName === 'string' && trimmedName.length > 0){
            const duplicate = await Category.findOne({
                name:trimmedName,
                _id: {$ne : id},
            });

            if(duplicate){
                throw new ServiceError(`Category with name "${trimmedName}" already exists`,409);
            }
        }
        allowedUpdates.name = updates.name;
    }
    if(updates.description !== undefined){
        allowedUpdates.description = updates.description;
    }
    return Category.findByIdAndUpdate(id, allowedUpdates, {
        returnDocument: 'after',
        runValidators: true,
    });   
}


//delete category by id

export async function deleteCategory(
    id: string    
):Promise<CategoryDocument | null>{
    const category = await Category.findById(id);

    if(!category){
        //either throw new error or return null
        //but return type as null must be defined 
        throw new ServiceError(`Category with id "${id}" not found`,404);
    }
    // Prevent orphaned references: block deletion while any expense still points to this category.
  const expenseUsingCategory = await ExpenseModel.exists({ category: id });
  if (expenseUsingCategory) {
    throw new ServiceError(
      'Cannot delete category because it is still associated with existing expenses',
      409
    );
  }

  return Category.findByIdAndDelete(id);
  //if return type null not mention will produce eror 
  //as you cant return CategoryDocumet in this
}