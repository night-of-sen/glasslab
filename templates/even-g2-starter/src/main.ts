import {
  CreateStartUpPageContainer,
  OsEventTypeList,
  TextContainerProperty,
  TextContainerUpgrade,
  waitForEvenAppBridge,
  type EvenAppBridge,
} from '@evenrealities/even_hub_sdk';

const HEADER = { id: 1, name: 'header-box' } as const;
const BODY = { id: 2, name: 'body-box' } as const;

const PROMPTS = [
  '1/3 · Welcome to Even G2\nTap temple or R1 ring to continue.',
  '2/3 · Optical Rule\nPure black is transparent. Keep APL <= 30%.',
  '3/3 · Ready to Build\nReplace PROMPTS with live API or AI data.',
];

let index = 0;
let bridgeRef: EvenAppBridge | null = null;

const statusEl = document.getElementById('status')!;
const previewEl = document.getElementById('preview')!;

async function renderCurrentSlide() {
  const text = PROMPTS[index];
  previewEl.textContent = text;
  if (!bridgeRef) return;

  await bridgeRef.textContainerUpgrade(
    new TextContainerUpgrade({
      containerID: BODY.id,
      containerName: BODY.name,
      content: text,
    })
  );
}

function advance(delta = 1) {
  index = (index + delta + PROMPTS.length) % PROMPTS.length;
  void renderCurrentSlide();
}

document.getElementById('btn-next')!.addEventListener('click', () => advance(1));

async function boot() {
  try {
    const bridge = await Promise.race([
      waitForEvenAppBridge(),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Bridge timeout (run inside Even Hub Simulator or Even App)')), 3000)
      ),
    ]);

    bridgeRef = bridge;
    statusEl.textContent = 'Connected to Even App Bridge (576×288 4-bit green HUD)';

    await bridge.createStartUpPageContainer(
      new CreateStartUpPageContainer({
        containerTotalNum: 2,
        textObject: [
          new TextContainerProperty({
            containerID: HEADER.id,
            containerName: HEADER.name,
            xPosition: 16,
            yPosition: 12,
            width: 544,
            height: 40,
            content: 'GLASSLAB HUD',
            isEventCapture: 0,
          }),
          new TextContainerProperty({
            containerID: BODY.id,
            containerName: BODY.name,
            xPosition: 16,
            yPosition: 64,
            width: 544,
            height: 208,
            content: PROMPTS[0],
            isEventCapture: 1,
          }),
        ],
      })
    );

    bridge.onEvenHubEvent((event) => {
      const sys = event.sysEvent;
      if (!sys) return;
      const type = sys.eventType ?? OsEventTypeList.CLICK_EVENT;
      if (type === OsEventTypeList.CLICK_EVENT || type === OsEventTypeList.SCROLL_BOTTOM_EVENT) {
        advance(1);
      } else if (type === OsEventTypeList.SCROLL_TOP_EVENT) {
        advance(-1);
      }
    });
  } catch (err) {
    statusEl.textContent = `Desktop preview mode: ${err instanceof Error ? err.message : String(err)}`;
  }
}

void boot();
