// ======================================================
// SAVEETHA CONTENT SCRIPT
// ======================================================


// ======================================================
// FIND TEXTAREA
// ======================================================

function findMessageTextarea() {

  return (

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
    )

  );

}


// ======================================================
// FIND SEND BUTTON
// ======================================================

function findSendButton() {

  return document.querySelector(
    "button.faculty-chat-send"
  );

}


// ======================================================
// INSERT TEXT
// ======================================================

function insertText(
  text
) {

  const textarea =
    findMessageTextarea();


  if (!textarea) {

    return {

      success: false,

      message:
        "Message textarea was not found."

    };

  }


  textarea.focus();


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


  textarea.dispatchEvent(
    new Event(
      "input",
      {
        bubbles: true
      }
    )
  );


  textarea.dispatchEvent(
    new Event(
      "change",
      {
        bubbles: true
      }
    )
  );


  textarea.focus();


  return {

    success: true

  };

}


// ======================================================
// MESSAGE LISTENER
// ======================================================

chrome.runtime.onMessage.addListener(

  (
    message,
    sender,
    sendResponse
  ) => {

    if (
      message.action !== "insertAndSend"
    ) {

      return;

    }


    const result =
      insertText(
        message.text
      );


    if (
      !result.success
    ) {

      sendResponse(
        result
      );

      return true;

    }


    const sendButton =
      findSendButton();


    if (!sendButton) {

      sendResponse({

        success: false,

        message:
          "faculty-chat-send button was not found."

      });

      return true;

    }


    if (
      sendButton.disabled
    ) {

      sendResponse({

        success: false,

        message:
          "Send button is disabled."

      });

      return true;

    }


    // Let the page process the input first.

    setTimeout(
      () => {

        sendButton.click();


        sendResponse({

          success: true

        });

      },
      400
    );


    return true;

  }

);