import {Request, Response} from 'express';
import * as categoryServices from '../services/category.services';
import { CategoryDocument } from '../models/category.model';
import type {
    CreateCategoryInput,
    UpdateCategoryInput
} from '../services/category.services';



