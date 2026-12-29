import type { BackupValidators } from '@/features/settings/model/backup'

import { isBackgroundValue } from '@/features/background/model/validation'
import { isLinksValue } from '@/features/links/model/validation'

export const BACKUP_VALIDATORS: BackupValidators = {
  background: isBackgroundValue,
  links: isLinksValue,
}
