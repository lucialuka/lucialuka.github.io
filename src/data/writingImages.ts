import imgOaTopDown from '../assets/images/writing_oa_top_to_bottom_1798118665298.jpg';
import imgOaRuntime from '../assets/images/writing_oa_runtime_1798119906821.jpg';
import imgSm80Isa from '../assets/images/writing_sm80_isa_1798118649873.jpg';
import imgP2pGossip from '../assets/images/writing_p2p_gossip_1798118669650.jpg';
import imgEngAiEra from '../assets/images/writing_eng_ai_era_1798118703882.jpg';
import imgAgiChaos from '../assets/images/writing_agi_chaos_1798118672311.jpg';
import type { WritingImageKey } from './content';

export const WRITING_IMAGE_MAP: Record<WritingImageKey, string | null> = {
  'oa-top-down': imgOaTopDown,
  'oa-runtime': imgOaRuntime,
  'sm80-isa': imgSm80Isa,
  'p2p-gossip': imgP2pGossip,
  'eng-ai-era': imgEngAiEra,
  'future-eng': '/blog/insights/Gemini_Generated_Image.jpeg',
  'post-ai-eng': null, // Rendered via bespoke HumanControlArtwork SVG component
  'agi-chaos': imgAgiChaos,
};
