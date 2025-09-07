import axios from "axios";
import connectMongoDB from "./mongoose.js";
import CodeModel from "./mongooseSchema.js";

export default async function handler(req, res) {
  await connectMongoDB();
  if (req.method !== "POST") {
    console.warn("⚠️ Invalid method:", req.method);
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const body = await new Promise((resolve, reject) => {
      let data = "";
      req.on("data", chunk => { data += chunk; });
      req.on("end", () => {
        try {
          resolve(JSON.parse(data || "{}"));
        } catch (err) {
          reject(err);
        }
      });
    });

    const { coupon, cartId, authToken, userId, pin } = body;

    if (!coupon || !cartId || !authToken || !userId || !pin) {
      console.error("❌ Missing fields:", body);
      return res.status(400).json({ error: "Missing required fields" });
    }

    console.log("🚀 Checking coupon:", coupon, "| Cart:", cartId);

    const response = await axios.get(
      "https://www.jiomart.com/mst/rest/v1/5/cart/apply_coupon",
      {
        params: { coupon_code: coupon, cart_id: cartId },
        headers: {
          authtoken: authToken,
          userid: userId,
          pin: pin,
          Accept: "application/json, text/plain, */*"
        }
      }
    );

    console.log("✅ Coupon result:", coupon, "| Status:", response.data?.status);

    // Check if coupon is successful and save to MongoDB
    if (response.data?.status === "success" || response.data?.status === "SUCCESS") {
      try {
        const couponData = new CodeModel({
          code: coupon,
          status: response.data?.status || "success",
          value: response.data?.discount_amount || response.data?.value || 0,
          createdAt: new Date()
        });

        await couponData.save();
        console.log("💾 Successfully saved coupon to MongoDB:", coupon);
      } catch (dbError) {
        console.error("❌ Error saving coupon to MongoDB:", dbError.message);
        // Don't fail the request if DB save fails
      }
    }

    return res.status(200).json({ coupon, result: response.data });
  } catch (err) {
    console.error("❌ Error for coupon:", req.body?.coupon, "|", err.message);
    return res.status(500).json({
      error: err.response?.data || err.message
    });
  }
}
