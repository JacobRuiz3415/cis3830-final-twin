import * as me from "melonjs";
import { PlayerEntity, HazardNodeEntity } from "./entities.js";

const resources = [
  { name: "sprites", type: "image", src: "data/img/sprites.png" },
  { name: "tileset", type: "image", src: "data/map/tileset.png" },
  { name: "twin_map", type: "tmx", src: "data/map/twin_map.json" }
];

class PlayScreen extends me.Stage {
  onResetEvent() {
    me.level.load("twin_map");
    this.hazardNode = me.game.world.getChildByName("hazardNode")[0];

    // Poll the Node.js Digital Twin state every 1000ms
    this.pollInterval = setInterval(async () => {
      try {
        const res = await fetch("/api/state");
        const data = await res.json();
        document.getElementById("status-text").textContent = data.alertMode ? "CRITICAL ALERT" : "NORMAL";
        document.getElementById("status-text").style.color = data.alertMode ? "#ff3333" : "#00ff00";
        document.getElementById("temp-text").textContent = data.temperature;
        document.getElementById("cmd-text").textContent = data.lastCommand;

        if (this.hazardNode) {
          this.hazardNode.setAlertState(data.alertMode);
        }
      } catch (err) {
        console.warn("Telemetry poll waiting for server...", err);
      }
    }, 1000);
  }

  onDestroyEvent() {
    clearInterval(this.pollInterval);
  }
}

me.device.onReady(async () => {
  if (!me.video.init(640, 480, { parent: "screen", scale: "auto" })) {
    alert("Your browser does not support HTML5 canvas.");
    return;
  }

  me.loader.preload(resources, () => {
    me.pool.register("mainPlayer", PlayerEntity);
    me.pool.register("hazardNode", HazardNodeEntity);

    me.input.bindKey(me.input.KEY.LEFT, "left");
    me.input.bindKey(me.input.KEY.RIGHT, "right");
    me.input.bindKey(me.input.KEY.SPACE, "jump", true);

    me.state.set(me.state.PLAY, new PlayScreen());
    me.state.change(me.state.PLAY);
  });
});