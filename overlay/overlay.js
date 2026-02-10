overwolf.windows.onMessageReceived.addListener(msg => {
  if (msg.id !== 'GAME_STATE') return;

  const r = msg.content.recommendation;

  document.getElementById('buy').innerText =
    r.buy ? `BUY ${r.buy}` : 'HOLD';

  document.getElementById('reason').innerText = r.reason;
});
