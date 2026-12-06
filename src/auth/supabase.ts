// يعيد استخدام العميل الموجود في ../lib/supabase حتى لا يكون في التطبيق عميلان
import { supabase as shared } from '../lib/supabase';
export const supabase = shared;
export const authConfigured = true;
