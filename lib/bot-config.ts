import bots from '@/configs/bots.json';
import voiceInstructions from '@/configs/voice-bot-instructions.json';
import textInstructions from '@/configs/text-bot-instructions.json';

export interface Bot {
  id: string;
  name: string;
  study: string;
  mode: 'text' | 'voice';
  personality: string;
  voice?: string;
  description: string;
}

export interface BotInstructions {
  name: string;
  voice?: string;
  temperature: number;
  instructions: string | string[];
}

export interface ProcessedBotInstructions {
  name: string;
  voice?: string;
  temperature: number;
  instructions: string;
}

export function getAllBots(): Bot[] {
  return bots as Bot[];
}

export function getBotById(botId: string): Bot | undefined {
  return (bots as Bot[]).find(bot => bot.id === botId);
}

export function getVoiceInstructions(botId: string): ProcessedBotInstructions | undefined {
  const config = (voiceInstructions as Record<string, BotInstructions>)[botId];
  
  if (!config) return undefined;
  
  // If instructions is an array, join with newlines
  if (Array.isArray(config.instructions)) {
    return {
      ...config,
      instructions: config.instructions.join('\n')
    };
  }
  
  return {
    ...config,
    instructions: config.instructions
  };
}

export function getTextInstructions(botId: string): ProcessedBotInstructions | undefined {
  const config = (textInstructions as Record<string, BotInstructions>)[botId];
  
  if (!config) return undefined;
  
  // If instructions is an array, join with newlines
  if (Array.isArray(config.instructions)) {
    return {
      ...config,
      instructions: config.instructions.join('\n')
    };
  }
  
  return {
    ...config,
    instructions: config.instructions
  };
}

