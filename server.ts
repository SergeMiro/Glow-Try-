import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import multer from "multer";
import Replicate from "replicate";
import dotenv from "dotenv";
import fs from "fs";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN,
});

const upload = multer({ dest: "uploads/" });

app.use(express.json({ limit: "50mb" }));

// API Routes
app.post("/api/try-on/hair", upload.single("person_image"), async (req: any, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No image uploaded" });

    // Using GFPGAN for a general "Glow Up" (face & hair enhancement)
    const output = await replicate.run(
      "tencentarc/gfpgan:928360859662a225674c6103f402841c97d2f2332d9a5138dccd766806df5e9a",
      {
        input: {
          img: fs.createReadStream(req.file.path),
          version: "v1.4",
          upscale: 2
        }
      }
    );

    // Cleanup
    fs.unlinkSync(req.file.path);

    res.json({ output });
  } catch (error: any) {
    if (req.file) fs.unlinkSync(req.file.path);
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/try-on/clothes", upload.fields([{ name: 'person_image', maxCount: 1 }, { name: 'garment_image', maxCount: 1 }]), async (req: any, res) => {
  try {
    const files = req.files;
    if (!files.person_image || !files.garment_image) {
      return res.status(400).json({ error: "Missing images" });
    }

    // Model: cuuupid/idm-vton
    const output = await replicate.run(
      "cuuupid/idm-vton:c8718e023034316562f49bb0d209547d0e3ca505ff770e795c7d19d29091c58d",
      {
        input: {
          human_img: fs.createReadStream(files.person_image[0].path),
          garm_img: fs.createReadStream(files.garment_image[0].path),
          garment_des: "clothing item",
          is_checked: true,
          is_checked_crop: false,
          denoise_steps: 30,
          seed: 42
        }
      }
    );

    // Cleanup
    fs.unlinkSync(files.person_image[0].path);
    fs.unlinkSync(files.garment_image[0].path);

    res.json({ output });
  } catch (error: any) {
    const files = req.files;
    if (files?.person_image) fs.unlinkSync(files.person_image[0].path);
    if (files?.garment_image) fs.unlinkSync(files.garment_image[0].path);
    res.status(500).json({ error: error.message });
  }
});

// Vite middleware for development
if (process.env.NODE_ENV !== "production") {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: "spa",
  });
  app.use(vite.middlewares);
} else {
  const distPath = path.join(process.cwd(), "dist");
  app.use(express.static(distPath));
  app.get("*", (req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
}

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
