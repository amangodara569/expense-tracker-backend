import mongoose, {Schema, type HydratedDocument} from 'mongoose';

export interface Category{
    name: string;
    description: string;
    createAt?: Date;
    updatedAt?: Date; 
    __v?: number;
}

export type CategoryDocument = HydratedDocument<Category>;
// HydratedDocument<ICategory> is a Mongoose generic utility type.
// * It combines our ICategory fields with MongoDB's generated _id and Mongoose methods (like .save()).


const categorySchema = new Schema<Category>({
    {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      unique: true, // Creates a unique index in MongoDB so two categories cannot share the same name
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt fields to the schema
    versionKey: false, // Removes the __v field from the schema
  }
});

// Compile the schema into a Mongoose Model bound to the "categories" collection in MongoDB.
const Category = mongoose.model<Category>('Category', categorySchema);

export default Category;