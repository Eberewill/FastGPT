import type {
  FastGPTFeConfigsType,
  PresentationNavigationType
} from '@fastgpt/global/common/system/types';

export type PrimaryNavigationId = keyof PresentationNavigationType;

const navigationDefaults: Required<PresentationNavigationType> = {
  chat: true,
  studio: true,
  datasets: true,
  account: true
};

/** 判断内置主导航项是否应展示；缺省配置始终保持 FastGPT 原有行为。 */
export const isPrimaryNavigationVisible = (
  id: PrimaryNavigationId,
  feConfigs?: FastGPTFeConfigsType
) => feConfigs?.presentation?.navigation?.[id] ?? navigationDefaults[id];

/** SaaS 展示面缺省开启，AfriTax 等聚焦产品可只隐藏入口而保留底层计量能力。 */
export const shouldShowSaas = (feConfigs?: FastGPTFeConfigsType) =>
  feConfigs?.presentation?.showSaas ?? true;

const hexToRgb = (hex: string) => {
  const value = Number.parseInt(hex.slice(1), 16);
  return {
    red: value >> 16,
    green: (value >> 8) & 255,
    blue: value & 255
  };
};

const mixChannel = (channel: number, target: number, weight: number) =>
  Math.round(channel + (target - channel) * weight);

const mixHex = (hex: string, target: number, weight: number) => {
  const { red, green, blue } = hexToRgb(hex);
  return `#${[red, green, blue]
    .map((channel) => mixChannel(channel, target, weight).toString(16).padStart(2, '0'))
    .join('')}`;
};

/** 从单个品牌色生成 Chakra 使用的完整色阶，非法值返回 undefined 以回退默认主题。 */
export const createPrimaryColorScale = (primaryColor?: string) => {
  if (!primaryColor || !/^#[0-9a-fA-F]{6}$/.test(primaryColor)) return;

  const color = primaryColor.toLowerCase();
  const { red, green, blue } = hexToRgb(color);
  return {
    1: `rgba(${red}, ${green}, ${blue}, 0.1)`,
    '015': `rgba(${red}, ${green}, ${blue}, 0.15)`,
    3: `rgba(${red}, ${green}, ${blue}, 0.3)`,
    5: `rgba(${red}, ${green}, ${blue}, 0.5)`,
    7: `rgba(${red}, ${green}, ${blue}, 0.7)`,
    9: `rgba(${red}, ${green}, ${blue}, 0.9)`,
    50: mixHex(color, 255, 0.94),
    100: mixHex(color, 255, 0.86),
    200: mixHex(color, 255, 0.72),
    300: mixHex(color, 255, 0.5),
    400: mixHex(color, 255, 0.25),
    500: mixHex(color, 255, 0.12),
    600: color,
    700: mixHex(color, 0, 0.15),
    800: mixHex(color, 0, 0.3),
    900: mixHex(color, 0, 0.45)
  };
};
