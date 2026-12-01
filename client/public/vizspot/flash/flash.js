// kpow.xyz/vizspot/flash: install vizSpot over Web Serial (ESP Web Tools, vendored in ewt/).
// Stable by default; ?beta installs the beta channel. The manifests and firmware
// files are written by vizSpot's tools/release.sh into ../fw/.
const beta = new URLSearchParams(location.search).has("beta");
const channel = beta ? "beta" : "stable";
const btn = document.getElementById("install");
btn.setAttribute("manifest", `/vizspot/fw/manifest-${channel}.json`);

if (!("serial" in navigator)) {
  document.getElementById("unsupported").hidden = false;
  document.getElementById("go").hidden = true;
}

fetch(`/vizspot/fw/${channel}.json`, { cache: "no-cache" })
  .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
  .then((j) => {
    document.getElementById("ver").textContent = j.version;
    document.getElementById("chan").textContent = beta ? "(beta)" : "";
  })
  .catch(() => {
    document.getElementById("ver").textContent = "unavailable";
    btn.querySelector("button").disabled = true;
  });
