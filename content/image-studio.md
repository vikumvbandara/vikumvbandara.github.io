---
title: "Image studio"
description: "Edit a photo with a prompt."
---

Upload your photo and describe the edit you want. This editor sends your photo and prompt to Hugging Face for processing.

Try this prompt: *Keep the person recognizable. Draw them in an anime RPG style, wearing a red scarf and playing guitar beside a campfire under the Milky Way.*

<div>
  <label for="editor-model">Choose a model</label>
  <select id="editor-model">
    <option value="flux">FLUX Kontext</option>
    <option value="qwen">Qwen Image Edit · Uncensored</option>
  </select>
  <p id="quota-note" hidden>Qwen uses shared ZeroGPU capacity. If you reach the guest quota, open the editor on Hugging Face and sign in.</p>
  <iframe id="photo-editor" title="FLUX Kontext photo editor" src="https://black-forest-labs-flux-1-kontext-dev.hf.space" style="width:100%;height:850px;border:0" loading="lazy"></iframe>
  <p><a id="direct-editor" href="https://huggingface.co/spaces/black-forest-labs/FLUX.1-Kontext-Dev">Open FLUX Kontext on Hugging Face</a></p>
</div>
<script>
(() => {
  const selector = document.getElementById("editor-model");
  const frame = document.getElementById("photo-editor");
  const link = document.getElementById("direct-editor");
  function selectEditor() {
    const qwen = selector.value === "qwen";
    const name = qwen ? "Qwen Image Edit · Uncensored" : "FLUX Kontext";
    const host = qwen ? "https://vbandar-vikumsspace.hf.space" : "https://black-forest-labs-flux-1-kontext-dev.hf.space";
    if (frame.getAttribute("src") !== host) frame.src = host;
    frame.title = name + " photo editor";
    link.href = "https://huggingface.co/spaces/" + (qwen ? "vbandar/VikumsSpace" : "black-forest-labs/FLUX.1-Kontext-Dev");
    link.textContent = "Open " + name + " on Hugging Face";
    document.getElementById("quota-note").hidden = !qwen;
  }
  selector.addEventListener("change", selectEditor);
  selectEditor();
})();
</script>