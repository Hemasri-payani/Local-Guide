import { createClient } from '@supabase/supabase-js'

const supabaseUrl='https://fzgbkmcsmlorxiyasxvf.supabase.co'
const supabaseKey='sb_publishable_MCVo_owaqslKBZnLb-49wQ_0vSJvIYl'

export const supabase = createClient(
    supabaseUrl,
    supabaseKey
)