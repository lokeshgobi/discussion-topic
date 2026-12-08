// ======================================================
// SAVEETHA AI DISCUSSION ASSISTANT
// ======================================================

const MODEL = "gemini-3.6-flash";

const API_URL =
  `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;


// ======================================================
// ELEMENTS
// ======================================================

const slide1 =
  document.getElementById("slide1");

const slide2 =
  document.getElementById("slide2");

const indicator1 =
  document.getElementById("indicator1");

const indicator2 =
  document.getElementById("indicator2");

const apiKeyInput =
  document.getElementById("apiKey");

const topicInput =
  document.getElementById("topic");

const discussionCountInput =
  document.getElementById("discussionCount");

const apiStatus =
  document.getElementById("apiStatus");

const generateStatus =
  document.getElementById("generateStatus");

const loading =
  document.getElementById("loading");

const discussionsContainer =
  document.getElementById(
    "discussionsContainer"
  );

const discussionsElement =
  document.getElementById(
    "discussions"
  );

const discussionCountLabel =
  document.getElementById(
    "discussionCountLabel"
  );


// ======================================================
// GENERATED DISCUSSIONS
// ======================================================

let generatedDiscussions = [];


// ======================================================
// LOAD SAVED API KEY
// ======================================================

chrome.storage.local.get(
  ["geminiApiKey"],
  (result) => {

    if (result.geminiApiKey) {

      apiKeyInput.value =
        result.geminiApiKey;

    }

  }
);


// ======================================================
// TOGGLE API KEY VISIBILITY
// ======================================================

document
  .getElementById("toggleKey")
  .addEventListener(
    "click",
    () => {

      if (
        apiKeyInput.type === "password"
      ) {

        apiKeyInput.type =
          "text";

      } else {

        apiKeyInput.type =
          "password";

      }

    }
  );


// ======================================================
// SAVE API KEY
// ======================================================

document
  .getElementById("saveApi")
  .addEventListener(
    "click",
    async () => {

      const key =
        apiKeyInput.value.trim();


      if (!key) {

        apiStatus.textContent =
          "Please enter your Gemini API key.";

        apiStatus.style.color =
          "#dc2626";

        return;

      }


      await chrome.storage.local.set({
        geminiApiKey: key
      });


      apiStatus.textContent =
        "✓ API key saved.";

      apiStatus.style.color =
        "#16a34a";

    }
  );


// ======================================================
// NEXT BUTTON
// ======================================================

document
  .getElementById("nextButton")
  .addEventListener(
    "click",
    () => {

      slide1.classList.remove(
        "active"
      );

      slide2.classList.add(
        "active"
      );

      indicator1.classList.remove(
        "active"
      );

      indicator2.classList.add(
        "active"
      );

    }
  );


// ======================================================
// BACK BUTTON
// ======================================================

document
  .getElementById("backButton")
  .addEventListener(
    "click",
    () => {

      slide2.classList.remove(
        "active"
      );

      slide1.classList.add(
        "active"
      );

      indicator2.classList.remove(
        "active"
      );

      indicator1.classList.add(
        "active"
      );

    }
  );


// ======================================================
// GENERATE BUTTON
// ======================================================

document
  .getElementById("generateButton")
  .addEventListener(
    "click",
    generateDiscussions
  );


// ======================================================
// GENERATE DISCUSSIONS
// ======================================================

async function generateDiscussions() {

  const topic =
    topicInput.value.trim();


  // ------------------------------------------
  // GET DISCUSSION COUNT
  // ------------------------------------------

  const discussionCount =
    parseInt(
      discussionCountInput.value,
      10
    );


  // ------------------------------------------
  // VALIDATE COUNT
  // ------------------------------------------

  if (
    isNaN(discussionCount) ||
    discussionCount < 1 ||
    discussionCount > 20
  ) {

    setStatus(
      "Please enter a number between 1 and 20.",
      false
    );

    return;

  }


  // ------------------------------------------
  // VALIDATE TOPIC
  // ------------------------------------------

  if (!topic) {

    setStatus(
      "Please enter a topic.",
      false
    );

    return;

  }


  // ------------------------------------------
  // GET API KEY
  // ------------------------------------------

  const stored =
    await chrome.storage.local.get(
      ["geminiApiKey"]
    );


  const apiKey =
    stored.geminiApiKey;


  if (!apiKey) {

    setStatus(
      "Please save your Gemini API key first.",
      false
    );

    return;

  }


  // ------------------------------------------
  // RESET UI
  // ------------------------------------------

  loading.classList.remove(
    "hidden"
  );


  discussionsContainer.classList.add(
    "hidden"
  );


  discussionsElement.innerHTML =
    "";


  generatedDiscussions = [];


  setStatus(
    `Generating ${discussionCount} discussion${
      discussionCount === 1
        ? ""
        : "s"
    }...`,
    true
  );


  try {

    // ==================================================
    // GEMINI PROMPT
    // ==================================================

    const prompt = `
I am a college student and I need to write
short discussion posts about this topic:

"${topic}"

Generate EXACTLY ${discussionCount} different
discussion answers.

IMPORTANT WRITING STYLE:

Each discussion must be between 6 and 10 lines.

The number of lines should vary naturally between
different discussions.

Do NOT make every discussion the same length.

For example:

- One discussion can be 6 lines.
- Another can be 7 lines.
- Another can be 8 lines.
- Another can be 9 lines.
- Another can be 10 lines.

The length should feel natural according to how much
needs to be explained.

ABSOLUTE LENGTH RULES:

- Minimum: 6 lines
- Maximum: 10 lines
- Never intentionally exceed 10 lines.
- Do not make every discussion exactly the same length.
- Keep the discussions short and focused.

The writing should look like something a normal
college student would write in an academic discussion
forum.

It should NOT look like a textbook, research paper,
professional article, formal report, or AI-generated
essay.

Use simple student-level English.

Write naturally.

Explain the topic in your own words.

Use technical terms when necessary, but explain them
in a simple and natural way.

Give a small example when it helps.

Each discussion should focus on a different point
or aspect of the topic.

Do not repeat the same explanation in every answer.

The content should actually discuss the topic instead
of only giving a definition.

Do not make the writing unnecessarily complicated.

Do not use overly professional vocabulary.

Do not use phrases that make the answer sound like
a formal research paper.

DO NOT use:

- Discussion 1
- Discussion 2
- Discussion 3
- Any numbering
- Introduction
- Conclusion
- Summary
- Overview
- Headings
- Subheadings
- Tables
- Bullet points
- Emojis
- Excessive formatting
- Formal research-paper language

Do not start an answer with:

"Introduction:"
"In conclusion:"
"To conclude:"
"Overall:"
"Furthermore:"
"Moreover:"
"It is important to note that:"
"From an academic perspective:"

Just write the actual discussion.

Each discussion must be a normal paragraph.

Do not add a title.

Do not label the discussions.

Do not use markdown headings.

There must be EXACTLY ${discussionCount} discussions.

Separate each discussion ONLY with:

---ANSWER_SEPARATOR---

Do not put anything before the first discussion.

Do not put anything after the last discussion.

The final response must contain only the
discussion contents and separators.
`;


    // ==================================================
    // CALL GEMINI
    // ==================================================

    const response =
      await fetch(
        API_URL,
        {

          method: "POST",

          headers: {

            "Content-Type":
              "application/json",

            "x-goog-api-key":
              apiKey

          },

          body: JSON.stringify({

            contents: [

              {

                role: "user",

                parts: [

                  {
                    text: prompt
                  }

                ]

              }

            ]

          })

        }
      );


    // ==================================================
    // READ RESPONSE
    // ==================================================

    const data =
      await response.json();


    // ==================================================
    // API ERROR
    // ==================================================

    if (!response.ok) {

      throw new Error(
        data?.error?.message ||
        `Gemini API error: ${response.status}`
      );

    }


    // ==================================================
    // EXTRACT GENERATED TEXT
    // ==================================================

    const text =
      data
        ?.candidates?.[0]
        ?.content?.parts
        ?.map(
          part =>
            part.text || ""
        )
        ?.join("\n")
        ?.trim();


    if (!text) {

      throw new Error(
        "Gemini returned an empty response."
      );

    }


    console.log(
      "Gemini response:",
      text
    );


    // ==================================================
    // SPLIT ANSWERS
    // ==================================================

    generatedDiscussions =
      splitDiscussions(text);


    // ==================================================
    // CHECK GENERATED COUNT
    // ==================================================

    if (
      generatedDiscussions.length <
      discussionCount
    ) {

      throw new Error(
        `Gemini generated ${generatedDiscussions.length} discussions instead of ${discussionCount}. Please try again.`
      );

    }


    // ==================================================
    // KEEP ONLY REQUESTED NUMBER
    // ==================================================

    generatedDiscussions =
      generatedDiscussions
        .slice(
          0,
          discussionCount
        )
        .map(
          cleanDiscussion
        );


    // ==================================================
    // DISPLAY
    // ==================================================

    displayDiscussions(
      generatedDiscussions
    );


    discussionCountLabel.textContent =
      `${discussionCount} discussion${
        discussionCount === 1
          ? ""
          : "s"
      }`;


    setStatus(
      `✓ ${discussionCount} discussion${
        discussionCount === 1
          ? ""
          : "s"
      } generated.`,
      true
    );

  }

  catch (error) {

    console.error(
      "Gemini error:",
      error
    );


    setStatus(
      error.message ||
      "Something went wrong while generating.",
      false
    );

  }

  finally {

    loading.classList.add(
      "hidden"
    );

  }

}


// ======================================================
// SPLIT GEMINI ANSWERS
// ======================================================

function splitDiscussions(
  text
) {

  return text

    .split(
      "---ANSWER_SEPARATOR---"
    )

    .map(
      part =>
        cleanDiscussion(part)
    )

    .filter(
      part =>
        part.length > 80
    );

}


// ======================================================
// CLEAN GENERATED TEXT
// ======================================================

function cleanDiscussion(
  text
) {

  return text

    // Remove Discussion labels
    .replace(
      /^\s*Discussion\s*\d+\s*:?\s*/i,
      ""
    )

    // Remove introduction labels
    .replace(
      /^\s*Introduction\s*:?\s*/i,
      ""
    )

    // Remove conclusion labels
    .replace(
      /^\s*Conclusion\s*:?\s*/i,
      ""
    )

    // Remove summary labels
    .replace(
      /^\s*Summary\s*:?\s*/i,
      ""
    )

    // Remove markdown headings
    .replace(
      /^#{1,6}\s*/gm,
      ""
    )

    // Remove bullet points
    .replace(
      /^\s*[-*•]\s+/gm,
      ""
    )

    // Remove numbered lines
    .replace(
      /^\s*\d+[\.\)]\s+/gm,
      ""
    )

    .trim();

}


// ======================================================
// DISPLAY DISCUSSIONS
// ======================================================

function displayDiscussions(
  discussions
) {

  discussionsElement.innerHTML =
    "";


  discussions.forEach(
    (discussion, index) => {

      // ------------------------------------------
      // CARD
      // ------------------------------------------

      const card =
        document.createElement(
          "div"
        );


      card.className =
        "discussion";


      // ------------------------------------------
      // TOP
      // ------------------------------------------

      const top =
        document.createElement(
          "div"
        );


      top.className =
        "discussion-top";


      // ------------------------------------------
      // INTERNAL NUMBER
      // ------------------------------------------

      const title =
        document.createElement(
          "div"
        );


      title.className =
        "discussion-title";


      title.textContent =
        `#${index + 1}`;


      // ------------------------------------------
      // SEND BUTTON
      // ------------------------------------------

      const sendButton =
        document.createElement(
          "button"
        );


      sendButton.className =
        "send-button";


      sendButton.textContent =
        "Send";


      sendButton.addEventListener(
        "click",
        async () => {

          await sendDiscussion(
            discussion,
            sendButton,
            index
          );

        }
      );


      // ------------------------------------------
      // TOP CONTENT
      // ------------------------------------------

      top.appendChild(
        title
      );


      top.appendChild(
        sendButton
      );


      // ------------------------------------------
      // PREVIEW
      // ------------------------------------------

      const preview =
        document.createElement(
          "div"
        );


      preview.className =
        "discussion-preview";


      preview.textContent =
        discussion;


      // ------------------------------------------
      // CARD CONTENT
      // ------------------------------------------

      card.appendChild(
        top
      );


      card.appendChild(
        preview
      );


      discussionsElement.appendChild(
        card
      );

    }
  );


  discussionsContainer.classList.remove(
    "hidden"
  );

}


// ======================================================
// SEND ONE DISCUSSION
// ======================================================

async function sendDiscussion(
  discussion,
  button,
  index
) {

  button.disabled =
    true;


  button.textContent =
    "Sending...";


  const success =
    await insertAndSendToSaveetha(
      discussion
    );


  if (success) {

    button.textContent =
      "✓ Sent";


    button.style.background =
      "#16a34a";


    setStatus(
      `Discussion ${index + 1} sent.`,
      true
    );

  }

  else {

    button.disabled =
      false;


    button.textContent =
      "Send";

  }

}


// ======================================================
// SEND ALL BUTTON
// ======================================================

document
  .getElementById("sendAll")
  .addEventListener(
    "click",
    sendAllDiscussions
  );


// ======================================================
// SEND ALL DISCUSSIONS
// ======================================================

async function sendAllDiscussions() {

  const total =
    generatedDiscussions.length;


  // ------------------------------------------
  // CHECK
  // ------------------------------------------

  if (
    total === 0
  ) {

    setStatus(
      "Generate discussions first.",
      false
    );

    return;

  }


  // ------------------------------------------
  // BUTTON
  // ------------------------------------------

  const sendAllButton =
    document.getElementById(
      "sendAll"
    );


  sendAllButton.disabled =
    true;


  sendAllButton.textContent =
    "Sending...";


  try {

    // ==========================================
    // SEND ONE BY ONE
    // ==========================================

    for (
      let i = 0;
      i < total;
      i++
    ) {

      const discussion =
        generatedDiscussions[i];


      // ------------------------------------------
      // STATUS
      // ------------------------------------------

      setStatus(
        `Sending ${i + 1}/${total}...`,
        true
      );


      // ------------------------------------------
      // FIND CARD
      // ------------------------------------------

      const cards =
        document.querySelectorAll(
          ".discussion"
        );


      const card =
        cards[i];


      const button =
        card?.querySelector(
          ".send-button"
        );


      if (button) {

        button.disabled =
          true;

        button.textContent =
          "Sending...";

      }


      // ------------------------------------------
      // SEND TO SAVEETHA
      // ------------------------------------------

      const success =
        await insertAndSendToSaveetha(
          discussion
        );


      // ------------------------------------------
      // STOP IF FAILED
      // ------------------------------------------

      if (!success) {

        if (button) {

          button.disabled =
            false;

          button.textContent =
            "Send";

        }


        throw new Error(
          `Sending stopped at discussion ${i + 1}.`
        );

      }


      // ------------------------------------------
      // MARK AS SENT
      // ------------------------------------------

      if (button) {

        button.textContent =
          "✓ Sent";

        button.style.background =
          "#16a34a";

      }


      // ==========================================
      // WAIT 10 SECONDS BEFORE NEXT DISCUSSION
      // ==========================================

      if (
        i < total - 1
      ) {

        for (
          let seconds = 10;
          seconds >= 1;
          seconds--
        ) {

          setStatus(
            `Discussion ${i + 1} sent. Next one in ${seconds}s...`,
            true
          );


          await wait(
            1000
          );

        }

      }

    }


    // ==========================================
    // COMPLETE
    // ==========================================

    sendAllButton.textContent =
      "✓ All Sent";


    setStatus(
      `✓ All ${total} discussions sent.`,
      true
    );

  }

  catch (error) {

    console.error(
      "Automatic sending error:",
      error
    );


    sendAllButton.disabled =
      false;


    sendAllButton.textContent =
      "Send All";


    setStatus(
      error.message ||
      "Sending stopped.",
      false
    );

  }

}


// ======================================================
// INSERT TEXT + CLICK SEND
// ======================================================

async function insertAndSendToSaveetha(
  text
) {

  try {

    // ------------------------------------------
    // GET ACTIVE TAB
    // ------------------------------------------

    const tabs =
      await chrome.tabs.query({
        active: true,
        currentWindow: true
      });


    if (
      !tabs ||
      tabs.length === 0
    ) {

      throw new Error(
        "No active browser tab."
      );

    }


    const tab =
      tabs[0];


    // ------------------------------------------
    // CHECK SAVEETHA URL
    // ------------------------------------------

    if (
      !tab.url ||
      !tab.url.startsWith(
        "https://learner.saveetha.in/academics/studentsubjects/"
      )
    ) {

      throw new Error(
        "Open the Saveetha subjects page first."
      );

    }


    // ------------------------------------------
    // EXECUTE INSIDE SAVEETHA
    // ------------------------------------------

    const results =
      await chrome.scripting.executeScript({

        target: {
          tabId: tab.id
        },

        func:
          insertTextAndClickSend,

        args: [
          text
        ]

      });


    const result =
      results?.[0]?.result;


    if (
      !result?.success
    ) {

      throw new Error(
        result?.message ||
        "Could not send the discussion."
      );

    }


    return true;

  }

  catch (error) {

    console.error(
      "Saveetha error:",
      error
    );


    setStatus(
      error.message,
      false
    );


    return false;

  }

}


// ======================================================
// THIS FUNCTION RUNS INSIDE SAVEETHA PAGE
// ======================================================

async function insertTextAndClickSend(
  text
) {

  // ------------------------------------------
  // FIND TEXTAREA
  // ------------------------------------------

  const textarea =
    document.querySelector(
      'textarea[name="message_text"]'
    )
    ||
    document.querySelector(
      'textarea[aria-label="Write a message"]'
    )
    ||
    document.querySelector(
      'textarea[placeholder="Write a message..."]'
    );


  if (!textarea) {

    return {

      success: false,

      message:
        "Could not find message_text textarea."

    };

  }


  // ------------------------------------------
  // FIND SEND BUTTON
  // ------------------------------------------

  const sendButton =
    document.querySelector(
      "button.faculty-chat-send"
    );


  if (!sendButton) {

    return {

      success: false,

      message:
        "Could not find faculty-chat-send button."

    };

  }


  // ------------------------------------------
  // CHECK BUTTON
  // ------------------------------------------

  if (
    sendButton.disabled
  ) {

    return {

      success: false,

      message:
        "Saveetha Send button is disabled."

    };

  }


  // ------------------------------------------
  // FOCUS TEXTAREA
  // ------------------------------------------

  textarea.focus();


  // ------------------------------------------
  // SET VALUE
  // ------------------------------------------

  const prototype =
    Object.getPrototypeOf(
      textarea
    );


  const setter =
    Object.getOwnPropertyDescriptor(
      prototype,
      "value"
    )?.set;


  if (setter) {

    setter.call(
      textarea,
      text
    );

  }

  else {

    textarea.value =
      text;

  }


  // ------------------------------------------
  // INPUT EVENT
  // ------------------------------------------

  textarea.dispatchEvent(
    new Event(
      "input",
      {
        bubbles: true
      }
    )
  );


  // ------------------------------------------
  // CHANGE EVENT
  // ------------------------------------------

  textarea.dispatchEvent(
    new Event(
      "change",
      {
        bubbles: true
      }
    )
  );


  // ------------------------------------------
  // WAIT FOR SAVEETHA
  // ------------------------------------------

  await new Promise(
    resolve =>
      setTimeout(
        resolve,
        400
      )
  );


  // ------------------------------------------
  // CLICK SEND
  // ------------------------------------------

  sendButton.click();


  return {

    success: true

  };

}


// ======================================================
// STATUS MESSAGE
// ======================================================

function setStatus(
  message,
  success
) {

  generateStatus.textContent =
    message;


  generateStatus.style.color =
    success
      ? "#16a34a"
      : "#dc2626";

}


// ======================================================
// WAIT FUNCTION
// ======================================================

function wait(
  milliseconds
) {

  return new Promise(
    resolve =>
      setTimeout(
        resolve,
        milliseconds
      )
  );

}