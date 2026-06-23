const form = document.querySelector("form");
const shortDiv = document.querySelector(".shortened");

const token = "Cn9WsPatQZwxuaGkiRDQZlxHrSLwaKQeVv7SjrT2Yuk5LN6p5R5nMi5LYfn7";

const shortList = localStorage.getItem("shortlist")
  ? JSON.parse(localStorage.getItem("shortlist"))
  : [];

renderLinks();

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const input = form.querySelector("input");
  const errorP = form.querySelector("p");

  const longStr = input.value;

  const response = await getShortened(longStr);

  if (response.error) {
    errorP.textContent = response.error;
    form.classList.add("error");
  } else {
    form.classList.remove("error");

    handlenewLink(response.data);
  }
});

async function getShortened(long) {
  let response = { data: null, error: null };
  try {
    const res = await fetch(
      `https://api.tinyurl.com/create?api_token=${token}`,
      {
        method: "POST",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          url: long,
        }),
      },
    );
    if (!res.ok) {
      const { errors } = await res.json();
      throw new Error(errors);
    }
    const { data } = await res.json();
    response.data = data;
  } catch (error) {
    response.error = error.message;
  }

  return response;
}

function handlenewLink(data) {
  shortList.push(data);

  localStorage.setItem("shortlist", JSON.stringify(shortList));

  renderLinks();
}

function renderLinks() {
  shortList.forEach((item) => {
    const shortItem = document.createElement("div");
    const longP = document.createElement("p");
    longP.classList.add("longP");

    longP.textContent = item.url;
    const shortP = document.createElement("p");
    shortP.textContent = item.tiny_url;
    shortP.classList.add("shortP");

    const copyBtn = document.createElement("button");
    copyBtn.textContent = "Copy";
    copyBtn.className = "copy";
    shortItem.append(longP, shortP, copyBtn);
    copyBtn.addEventListener("click", async () => {
      copyBtn.classList.add("copied");
      copyBtn.textContent = "Copied!";
      copyBtn.disabled = true;
      await navigator.clipboard.writeText(item.tiny_url);

      setTimeout(() => {
        copyBtn.classList.remove("copied");
        copyBtn.textContent = "copy";
        copyBtn.disabled = false;
      }, 2000);
    });

    shortDiv.append(shortItem);
  });
}
