import { Context, Telegraf } from "telegraf";
import "dotenv/config";

if (!process.env.BOT_TOKEN) {
  throw new Error("BOT_TOKEN must be provided!");
}
const bot = new Telegraf(process.env.BOT_TOKEN);

bot.start((ctx) => {
  console.log("#########################################");
  console.dir(ctx, { depth: null });
  console.log("#########################################");
  ctx.reply("لطفا برای تبدیل پست،‌ لینک پست را ارسال کنید.");
});

bot.on("photo", async (ctx) => {
  const photo = ctx.message.photo;
  const largestPhotoFileId = photo[photo.length - 1].file_id;

  // Check for caption
  const originalCaption =
    "caption" in ctx.message ? ctx.message.caption : undefined;

  let newCaption = `عنوان:\nسایز:\nقیمت:`; // Default/fallback

  if (originalCaption) {
    // Parse the original caption
    const lines = originalCaption.split("\n");
    let titleParts: string[] = [];
    let size = "";
    let color = "";
    let price = "";

    for (let line of lines) {
      line = line.trim();
      if (!line) continue;

      if (line.startsWith("📐")) {
        size = line.slice(1).trim();
      } else if (line.startsWith("🎨")) {
        color = line.slice(1).trim();
      } else if (line.startsWith("💰")) {
        price = line.slice(1).replace("قیمت", "").trim();
      } else {
        // Clean known emojis and underscores from title parts
        let cleaned = line
          .replace(/🇮🇷/g, "")
          .replace(/👌/g, "")
          .replace(/__/g, " ")
          .trim();
        if (cleaned) titleParts.push(cleaned);
      }
    }

    // Assemble title
    let title = titleParts.join(" ");
    if (color) {
      title += ` ${color}`;
    }

    // Build new caption if all parts are found
    if (title && size && price) {
      newCaption = `عنوان: ${title}\nسایز: ${size}\nقیمت: ${price}`;
    }
  }

  console.log("New Caption:", JSON.stringify(newCaption, null, 2));

  await ctx.replyWithPhoto(largestPhotoFileId, { caption: JSON.stringify(newCaption, null, 2) });
});

bot.launch(() => console.log("Bot is running"));
