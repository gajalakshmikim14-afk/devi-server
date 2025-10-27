import express from "express";
import bodyParser from "body-parser";
import dialogflow from "dialogflow";

const app = express();
app.use(bodyParser.json());

const projectId = "devi-ilfg"; // 👈 Replace this
const sessionClient = new dialogflow.SessionsClient({
  keyFilename: "./service-account.json" // 👈 we’ll add this file next
});

// 🌐 Root route to check if it’s running
app.get("/", (req, res) => {
  res.send("Devi server is running! 🌸");
});

// 🎧 Endpoint Twilio will hit
app.post("/dialogflow", async (req, res) => {
  try {
    const text = req.body.SpeechResult || req.body.Body || "Hello";
    console.log("User said:", text);

    const sessionPath = sessionClient.sessionPath(projectId, "twilio-session");
    const request = {
      session: sessionPath,
      queryInput: {
        text: {
          text,
          languageCode: "en-IN"
        }
      }
    };

    const responses = await sessionClient.detectIntent(request);
    const result = responses[0].queryResult.fulfillmentText;

    console.log("Devi says:", result);

    const twiml = `
      <?xml version="1.0" encoding="UTF-8"?>
      <Response>
        <Say voice="Polly.Aditi" language="en-IN">${result}</Say>
      </Response>
    `;
    res.type("text/xml").send(twiml);
  } catch (err) {
    console.error(err);
    res.status(500).send("Something went wrong");
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Devi server running on port ${PORT}`));
