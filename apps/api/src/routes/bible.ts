import { Router, Request, Response } from 'express';
import { getPassage, compareTranslations } from '../services/bible/passage-service';

const router = Router();

/**
 * GET /api/bible/passage?ref=John 3:16&translation=KJV
 * Fetches a Bible passage with caching
 */
router.get('/passage', async (req: Request, res: Response) => {
  try {
    const { ref, translation = 'KJV' } = req.query;

    if (!ref || typeof ref !== 'string') {
      return res.status(400).json({
        error: 'Missing or invalid "ref" query parameter',
      });
    }

    const result = await getPassage(ref, translation as string);

    return res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Error fetching passage:', error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : 'Failed to fetch passage',
    });
  }
});

/**
 * GET /api/bible/compare?ref=John 3:16&translations=KJV,ASV,WEB
 * Compares a passage across multiple translations
 */
router.get('/compare', async (req: Request, res: Response) => {
  try {
    const { ref, translations = 'KJV' } = req.query;

    if (!ref || typeof ref !== 'string') {
      return res.status(400).json({
        error: 'Missing or invalid "ref" query parameter',
      });
    }

    const translationList =
      typeof translations === 'string'
        ? translations.split(',').map((t) => t.trim())
        : ['KJV'];

    const result = await compareTranslations(ref, translationList);

    return res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Error comparing translations:', error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : 'Failed to compare translations',
    });
  }
});

export default router;
