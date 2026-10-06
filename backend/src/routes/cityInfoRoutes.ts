import { Router } from 'express'
import { getCityInfo } from '../controllers/cityInfoController'

const router = Router()

/**
 * GET /api/city-info?city=NAME&groupType=solo&startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
 * Returns: city text info (LLM) + Pexels photos, Redis-cached for 7 days.
 */
router.get('/', getCityInfo)

export default router
