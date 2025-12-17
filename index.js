
import express from "express";
import axios from "axios";
import crypto from "crypto";

const app = express();
app.use(express.json());

const API_KEY = process.env.BYBIT_KEY;
const API_SECRET = process.env.BYBIT_SECRET;

function sign(timestamp, recvWindow, query) {
  return crypto
    .createHmac("sha256", API_SECRET)
    .update(timestamp + API_KEY + recvWindow + query)
    .digest("hex");
}

app.get("/saldo", async (req, res) => {
  const timestamp = Date.now().toString();
  const recvWindow = "5000";
  const query = "accountType=UNIFIED";

  try {
    const response = await axios.get(
      `https://api.bybit.com/v5/account/wallet-balance?${query}`,
      {
        headers: {
          "X-BAPI-API-KEY": API_KEY,
          "X-BAPI-SIGN": sign(timestamp, recvWindow, query),
          "X-BAPI-TIMESTAMP": timestamp,
          "X-BAPI-RECV-WINDOW": recvWindow
        }
      }
    );
    res.json(response.data);
  } catch (err) {
    res.status(500).json(err.response?.data || err.message);
  }
});

app.post("/order", async (req, res) => {
  const { symbol, side, qty } = req.body;
  const timestamp = Date.now().toString();
  const recvWindow = "5000";

  const body = JSON.stringify({
    category: "linear",
    symbol,
    side,
    orderType: "Market",
    qty
  });

  const signStr = timestamp + API_KEY + recvWindow + body;
  const signature = crypto
    .createHmac("sha256", API_SECRET)
    .update(signStr)
    .digest("hex");

  try {
    const response = await axios.post(
      "https://api.bybit.com/v5/order/create",
      body,
      {
        headers: {
          "X-BAPI-API-KEY": API_KEY,
          "X-BAPI-SIGN": signature,
          "X-BAPI-TIMESTAMP": timestamp,
          "X-BAPI-RECV-WINDOW": recvWindow,
          "Content-Type": "application/json"
        }
      }
    );
    res.json(response.data);
  } catch (err) {
    res.status(500).json(err.response?.data || err.message);
  }
});

app.listen(3000, () => console.log("🤖 Bybit BOT ONLINE"));
