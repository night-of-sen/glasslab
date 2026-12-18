# Even Realities G2 — Verified `@evenrealities/even_hub_sdk` API Patterns

All patterns below are verified against `@evenrealities/even_hub_sdk` (`edition: "202601"`).

## 1. Bridge Initialization & Device Status

```ts
import {
  waitForEvenAppBridge,
  DeviceConnectType,
} from '@evenrealities/even_hub_sdk';

export async function initBridge() {
  const bridge = await waitForEvenAppBridge();
  const [user, device] = await Promise.all([
    bridge.getUserInfo(),
    bridge.getDeviceInfo(),
  ]);

  const unsubStatus = bridge.onDeviceStatusChanged((status) => {
    if (status.connectType === DeviceConnectType.Connected) {
      console.log('Even G2 connected');
    }
  });

  const unsubLaunch = bridge.onLaunchSource((source) => {
    if (source === 'glassesMenu') {
      console.log('Launched directly from glasses menu');
    }
  });

  return { bridge, user, device, cleanup: () => { unsubStatus(); unsubLaunch(); } };
}
```

## 2. Startup Page Layout (576×288) & Live Text Upgrade

Keep container IDs and names as constants so `textContainerUpgrade` never mismatches.

```ts
import {
  CreateStartUpPageContainer,
  TextContainerProperty,
  TextContainerUpgrade,
  type EvenAppBridge,
} from '@evenrealities/even_hub_sdk';

export const HEADER_BOX = { id: 1, name: 'header-text' } as const;
export const BODY_BOX = { id: 2, name: 'body-text' } as const;

export async function mountHud(bridge: EvenAppBridge, title: string, body: string) {
  await bridge.createStartUpPageContainer(
    new CreateStartUpPageContainer({
      containerTotalNum: 2,
      textObject: [
        new TextContainerProperty({
          containerID: HEADER_BOX.id,
          containerName: HEADER_BOX.name,
          xPosition: 16,
          yPosition: 12,
          width: 544,
          height: 44,
          content: title,
          isEventCapture: 0,
        }),
        new TextContainerProperty({
          containerID: BODY_BOX.id,
          containerName: BODY_BOX.name,
          xPosition: 16,
          yPosition: 68,
          width: 544,
          height: 204,
          content: body,
          isEventCapture: 1, // Exactly ONE container captures events
        }),
      ],
    })
  );
}

export async function updateBodyText(bridge: EvenAppBridge, nextContent: string) {
  await bridge.textContainerUpgrade(
    new TextContainerUpgrade({
      containerID: BODY_BOX.id,
      containerName: BODY_BOX.name,
      content: nextContent,
    })
  );
}
```

## 3. Handling Temple Touchpads & R1 Ring Events

```ts
import { OsEventTypeList, type EvenAppBridge } from '@evenrealities/even_hub_sdk';

export function subscribeInput(
  bridge: EvenAppBridge,
  handlers: {
    onClick: (source?: string) => void;
    onDoubleClick?: (source?: string) => void;
    onScrollUp?: () => void;
    onScrollDown?: () => void;
  }
) {
  return bridge.onEvenHubEvent((event) => {
    const sys = event.sysEvent;
    if (!sys) return;

    const eventType = sys.eventType ?? OsEventTypeList.CLICK_EVENT;
    const source = (sys as { eventSource?: string }).eventSource; // GLASSES_R | GLASSES_L | RING

    switch (eventType) {
      case OsEventTypeList.CLICK_EVENT:
        handlers.onClick(source);
        break;
      case OsEventTypeList.DOUBLE_CLICK_EVENT:
        handlers.onDoubleClick?.(source);
        break;
      case OsEventTypeList.SCROLL_TOP_EVENT:
        handlers.onScrollUp?.();
        break;
      case OsEventTypeList.SCROLL_BOTTOM_EVENT:
        handlers.onScrollDown?.();
        break;
    }
  });
}
```

## 4. Glasses Microphone & IMU Streaming

Always create the startup page **before** enabling glasses MIC.

```ts
import {
  AudioInputSource,
  ImuReportPace,
  type EvenAppBridge,
} from '@evenrealities/even_hub_sdk';

export async function startGlassesMic(bridge: EvenAppBridge) {
  await bridge.audioControl(true, AudioInputSource.Glasses);
}

export async function startImu(bridge: EvenAppBridge) {
  await bridge.imuControl(true, ImuReportPace.P500);
}
```

## 5. Updating Monochrome Image Containers

```ts
import { ImageRawDataUpdateResult, type EvenAppBridge } from '@evenrealities/even_hub_sdk';

export async function pushGrayscaleIcon(
  bridge: EvenAppBridge,
  containerID: number,
  containerName: string,
  grayscaleBytes: number[]
) {
  const result = await bridge.updateImageRawData({
    containerID,
    containerName,
    imageData: grayscaleBytes,
  });
  if (result !== ImageRawDataUpdateResult.success) {
    throw new Error(`Even G2 image update failed: ${String(result)}`);
  }
}
```
