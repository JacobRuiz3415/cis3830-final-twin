import * as me from "melonjs";

export class PlayerEntity extends me.Entity {
  constructor(x, y, settings) {
    super(x, y, { ...settings, width: 64, height: 64 });
    this.body.setMaxVelocity(4, 15);
    this.body.setFriction(0.4, 0);

    this.renderable = new me.Sprite(0, 0, {
      image: me.loader.getImage("sprites"),
      framewidth: 64,
      frameheight: 64
    });
    this.renderable.addAnimation("walk", [0, 1, 2, 3], 150);
    this.renderable.setCurrentAnimation("walk");
  }

  update(dt) {
    if (me.input.isKeyPressed("left")) {
      this.body.force.x = -this.body.maxVel.x;
      this.renderable.flipX(true);
    } else if (me.input.isKeyPressed("right")) {
      this.body.force.x = this.body.maxVel.x;
      this.renderable.flipX(false);
    }
    if (me.input.isKeyPressed("jump") && !this.body.jumping && !this.body.falling) {
      this.body.force.y = -this.body.maxVel.y;
    }
    return super.update(dt) || this.body.vel.x !== 0 || this.body.vel.y !== 0;
  }

  onCollision() {
    return true;
  }
}

export class HazardNodeEntity extends me.Entity {
  constructor(x, y, settings) {
    super(x, y, { ...settings, width: 64, height: 64 });
    this.body.collisionType = me.collision.types.NO_OBJECT;
    this.isAlert = false;

    this.renderable = new me.Sprite(0, 0, {
      image: me.loader.getImage("sprites"),
      framewidth: 64,
      frameheight: 64
    });
    this.renderable.addAnimation("normal", [4]);
    this.renderable.addAnimation("alert", [5]);
    this.renderable.setCurrentAnimation("normal");
  }

  setAlertState(alertActive) {
    if (this.isAlert !== alertActive) {
      this.isAlert = alertActive;
      this.renderable.setCurrentAnimation(alertActive ? "alert" : "normal");
    }
  }
}