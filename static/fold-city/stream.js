// Set to your HTTPS Pixel Streaming player page after provisioning the UE5 host.
// No automatic external connections or third-party embeds.
const pixelStreamingPlayer = ''
if (pixelStreamingPlayer.startsWith('https://')) {
  const button = document.getElementById('unreal')
  button.hidden = false
  button.title = 'Open the live Unreal Engine stream'
  button.onclick = () => window.open(pixelStreamingPlayer, '_blank', 'noopener,noreferrer')
}
