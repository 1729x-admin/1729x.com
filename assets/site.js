/* homepage: filter the posts by branch, latest 8. Without this script the links open the branch pages. */
const list = document.getElementById("posts");
if (list) {
  const links = [...document.querySelectorAll(".filter a")], items = [...list.children], empty = document.getElementById("empty");
  const show = (branch) => {
    let n = 0;
    for (const item of items) item.hidden = !((branch === "all" || item.dataset.branch === branch) && ++n <= 8);
    for (const link of links) link.dataset.branch === branch ? link.setAttribute("aria-current", "true") : link.removeAttribute("aria-current");
    list.hidden = n === 0;
    empty.hidden = n > 0;
  };
  const fromAddress = () => show(links.some((l) => l.dataset.branch === location.hash.slice(1)) ? location.hash.slice(1) : "all");
  for (const link of links) link.addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const branch = link.dataset.branch;
    history.replaceState(null, "", branch === "all" ? "/" : "#" + branch);
    show(branch);
  });
  addEventListener("hashchange", fromAddress);
  fromAddress();
}

/* subscribe: asks Mailchimp in the background, so the reader stays on the page. Without it the form opens Mailchimp. */
const form = document.querySelector(".subscribe form");
if (form) form.addEventListener("submit", (e) => {
  e.preventDefault();
  const button = form.querySelector("button"), note = document.querySelector(".subscribe .note"), script = document.createElement("script"), name = "mc" + Date.now();
  const url = new URL(form.action.replace("/post?", "/post-json?"));
  new FormData(form).forEach((value, key) => url.searchParams.set(key, value));
  url.searchParams.set("c", name);
  const finish = (text) => { clearTimeout(timer); script.remove(); window[name] = () => {}; button.disabled = false; note.textContent = text; };
  const timer = setTimeout(() => finish("That did not go through. Please try again."), 12000);
  window[name] = (reply) => {
    const message = String(reply.msg || "").replace(/<[^>]*>/g, "").replace(/^\d+ - /, "");
    if (reply.result === "success") { form.reset(); finish("Check your inbox and confirm your address."); }
    else finish(/already subscribed/i.test(message) ? "You are already subscribed." : message || "That did not go through. Please try again.");
  };
  script.onerror = () => finish("That did not go through. Please try again.");
  script.src = url;
  button.disabled = true;
  note.textContent = "Subscribing…";
  document.head.append(script);
});
