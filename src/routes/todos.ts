import { Router, Request, Response } from "express";
import { pool } from "../db";

const router = Router();

// อ่านรายการทั้งหมด (Read)
router.get("/", async (_req: Request, res: Response) => {
  try {
    const { rows } = await pool.query(
      "SELECT id, title, completed, created_at, updated_at FROM todos ORDER BY id DESC"
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch todos" });
  }
});

// สร้างรายการใหม่ (Create)
router.post("/", async (req: Request, res: Response) => {
  const title = String(req.body?.title ?? "").trim();
  if (!title) {
    res.status(400).json({ message: "title is required" });
    return;
  }

  try {
    const { rows } = await pool.query(
      "INSERT INTO todos (title) VALUES ($1) RETURNING id, title, completed, created_at, updated_at",
      [title]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to create todo" });
  }
});

// แก้ไข/ติ๊กเสร็จสิ้น (Update)
router.patch("/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ message: "Invalid id" });
    return;
  }

  const { title, completed } = req.body ?? {};
  const updates: string[] = [];
  const values: unknown[] = [];

  if (typeof title === "string" && title.trim().length > 0) {
    values.push(title.trim());
    updates.push(`title = $${values.length}`);
  }
  if (typeof completed === "boolean") {
    values.push(completed);
    updates.push(`completed = $${values.length}`);
  }
  if (updates.length === 0) {
    res.status(400).json({ message: "Nothing to update" });
    return;
  }

  updates.push("updated_at = NOW()");
  values.push(id);

  try {
    const { rows } = await pool.query(
      `UPDATE todos SET ${updates.join(", ")} WHERE id = $${values.length} RETURNING id, title, completed, created_at, updated_at`,
      values
    );
    if (rows.length === 0) {
      res.status(404).json({ message: "Todo not found" });
      return;
    }
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to update todo" });
  }
});

// ลบรายการ (Delete)
router.delete("/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ message: "Invalid id" });
    return;
  }

  try {
    const { rowCount } = await pool.query("DELETE FROM todos WHERE id = $1", [id]);
    if (rowCount === 0) {
      res.status(404).json({ message: "Todo not found" });
      return;
    }
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to delete todo" });
  }
});

export default router;