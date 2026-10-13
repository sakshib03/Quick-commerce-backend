const express=require("express");
const pool=require("./src/config/db");
const authRoutes=require("./src/routes/authRoutes");
const userRoutes=require("./src/routes/userRoutes");
const addressRoutes=require("./src/routes/addressRoutes");
const serviceabilityRoutes = require("./src/routes/serviceabilityRoutes");
const categoryRoutes = require("./src/routes/categoryRoutes");
const subcategoryRoutes = require("./src/routes/subcategoryRoutes");
const brandRoutes=require("./src/routes/brandRoutes");
const productRoutes = require("./src/routes/productRoutes");
const productVariantRoutes = require("./src/routes/productVariantRoutes");
const productImageRoutes = require("./src/routes/productImageRoutes");
const storeRoutes = require("./src/routes/storeRoutes");
const storeStaffRoutes = require("./src/routes/storeStaffRoutes");
const inventoryRoutes = require("./src/routes/inventoryRoutes");
const cartRoutes=require("./src/routes/cartRoutes");
const cartItemRoutes = require("./src/routes/cartItemRoutes");
const orderRoutes=require("./src/routes/orderRoutes");
const deliveryPartnerRoutes = require("./src/routes/deliveryPartnerRoutes");
const offerRoutes = require("./src/routes/offerRoutes");
const couponRoutes = require("./src/routes/couponRoutes");
const reviewRoutes = require("./src/routes/reviewRoutes");
const bannerRoutes = require("./src/routes/bannerRoutes");
const notificationRoutes = require("./src/routes/notificationRoutes");
const path = require("path");
const cors = require("cors");
const auditLogRoutes = require("./src/routes/auditLogRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/auth",authRoutes);
app.use("/api/users",userRoutes);
app.use("/api/addresses",addressRoutes);
app.use("/api/serviceability", serviceabilityRoutes);

app.use("/api/categories", categoryRoutes);
app.use("/api/subcategories", subcategoryRoutes);
app.use("/api/brands",brandRoutes);
app.use("/api/products", productRoutes);
app.use("/api/product-variants", productVariantRoutes);
app.use("/api/product-images", productImageRoutes);

app.use("/api/stores", storeRoutes);
app.use("/api/store-staff", storeStaffRoutes);

app.use("/api/inventory", inventoryRoutes);

app.use("/api/carts", cartRoutes);
app.use("/api/cart-items", cartItemRoutes);

app.use("/api/orders",orderRoutes);
app.use("/api/delivery-partners", deliveryPartnerRoutes);
app.use("/api/offers", offerRoutes);
app.use("/api/coupons", couponRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/banners", bannerRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/audit-logs", auditLogRoutes);


pool.query("SELECT current_database()")
    .then(()=>{
        console.log("PostgreSQL connected successfully");
    })
    .catch((err)=>{
        console.log("PostgreSQL connection failed",err.message);
    });

app.get("/",(req,res)=>{
    res.json({
        success:true,
        message:"customer service is running it",
    });
});

app.listen(PORT,()=>{
    console.log(`server running on port: ${PORT}`);
});