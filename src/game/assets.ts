export type SpriteSet = {
  hero: HTMLImageElement | null;
  ride: HTMLImageElement[];
  jump: HTMLImageElement[];
  duck: HTMLImageElement[];
  hurt: HTMLImageElement[];
  bird: HTMLImageElement[];
  cone: HTMLImageElement | null;
  crate: HTMLImageElement | null;
  rock: HTMLImageElement | null;
  trees: HTMLImageElement | null;
  city: HTMLImageElement | null;
  sad: HTMLImageElement | null;
  cheer: HTMLImageElement | null;
};

function loadImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img.naturalWidth > 0 ? img : null);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

async function loadFrames(prefix: string, count: number, version = 0): Promise<HTMLImageElement[]> {
  const q = version ? `?v=${version}` : "";
  const frames = await Promise.all(
    Array.from({ length: count }, (_, i) => loadImage(`/game/${prefix}-${i}.png${q}`)),
  );
  return frames.filter((img): img is HTMLImageElement => img !== null);
}

export async function loadSprites(): Promise<SpriteSet> {
  const [ride, jump, duck, hurt, bird, cone, crate, rock, trees, city, sad, cheer] =
    await Promise.all([
      loadFrames("ride", 4, 4),
      loadFrames("jump", 4, 4),
      loadFrames("duck", 4, 4),
      loadFrames("hurt", 4, 4),
      loadFrames("bird", 4),
      loadImage("/game/cone.png"),
      loadImage("/game/crate.png"),
      loadImage("/game/rock.png"),
      loadImage("/game/trees.png"),
      loadImage("/game/bg-city.jpg"),
      loadImage("/game/sad.png?v=4"),
      loadImage("/game/cheer.png"),
    ]);
  return { hero: ride[0] ?? null, ride, jump, duck, hurt, bird, cone, crate, rock, trees, city, sad, cheer };
}
