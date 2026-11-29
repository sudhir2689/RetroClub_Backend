import { Router, type Request, type Response } from "express";
import { Types } from "mongoose";
import { asyncHandler } from "../../utils/asyncHandler";
import { Category } from "../../models/Category";
import { ok } from "../../utils/envelope";
import { Product } from "../../models/Product";
import { requireFound } from "../../utils/helpers";

export const customerProductRouter = Router();

type ProductSort = "recent" | "price-low" | "price-high";

type ProductAppliedFilterListQuery = {
  search?: string;
  category?: string;
  brand?: string;
  color?: string;
  size?: string;
  sort?: ProductSort;
};

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

customerProductRouter.get(
  "/categories",

  asyncHandler(async (_req: Request, res: Response) => {
    const categories = await Category.find({}).sort({ name: 1 });

    res.json(ok(categories));
  }),
);

customerProductRouter.get(
  "/products",

  asyncHandler(
    async (
      req: Request<{}, {}, {}, ProductAppliedFilterListQuery>,
      res: Response,
    ) => {
      const search = (req.query.search || "").trim();
      const category = (req.query.category || "").trim();
      const brand = (req.query.brand || "").trim();
      const color = (req.query.color || "").trim();
      const size = (req.query.size || "").trim();
      const sort: ProductSort = req.query.sort || "recent";

      const query: Record<string, unknown> = {
        status: "active",
      };

      if (category) {
        query.category = category;
      }
      if (brand) {
        query.brand = brand;
      }
      if (color) {
        query.colors = color;
      }
      if (size) {
        query.sizes = size;
      }

      if (search) {
        const safeSearch = escapeRegex(search);
        const searchRegex = new RegExp(safeSearch, "i");

        // Resolve category names matching the search term
        const matchingCategories = await Category.find({
          name: { $regex: searchRegex },
        }).select("_id");
        const categoryIds = matchingCategories.map((c) => c._id);

        query.$or = [
          { title: { $regex: searchRegex } },
          { brand: { $regex: searchRegex } },
          { colors: { $regex: searchRegex } },
          {
            sizes: {
              $in: [new RegExp(`^${safeSearch}$`, "i"), search.toUpperCase()],
            },
          },
          { description: { $regex: searchRegex } },
          ...(categoryIds.length > 0
            ? [{ category: { $in: categoryIds } }]
            : []),
        ];
      }

      let sortOption: Record<string, 1 | -1> = { createdAt: -1 };

      if (sort === "price-low") {
        sortOption = { price: 1 };
      }

      if (sort === "price-high") {
        sortOption = { price: -1 };
      }

      const products = await Product.find(query)
        .populate("category", "name")
        .sort(sortOption);

      res.json(ok(products));
    },
  ),
);

customerProductRouter.get(
  "/products/:id",

  asyncHandler(async (req: Request, res: Response) => {
    const productId = req.params.id;

    const product = await Product.findOne({
      _id: productId,
      status: "active",
    }).populate("category", "name");

    const foundProduct = requireFound(product, "Product not found", 404);

    const categoryId =
      (foundProduct.category as any)?._id || foundProduct.category;

    const relatedProducts = await Product.find({
      _id: { $ne: foundProduct._id },
      category: categoryId,
      status: "active",
    })
      .populate("category", "name")
      .sort({ createdAt: -1 })
      .limit(4);

    res.json(
      ok({
        product: foundProduct,
        relatedProducts,
      }),
    );
  }),
);
