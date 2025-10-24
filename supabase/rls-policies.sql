-- Row Level Security (RLS) Policies for BundaHara AI
-- This ensures users can only access their own financial data

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE savings_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE debts ENABLE ROW LEVEL SECURITY;
ALTER TABLE telegram_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE split_bills ENABLE ROW LEVEL SECURITY;

-- Users table policies
-- Users can view their own profile
CREATE POLICY "Users can view own profile" ON users
    FOR SELECT USING (auth.uid()::text = clerk_user_id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile" ON users
    FOR UPDATE USING (auth.uid()::text = clerk_user_id);

-- Wallets table policies
-- Users can view all their wallets
CREATE POLICY "Users can view own wallets" ON wallets
    FOR SELECT USING (auth.uid()::text = user_id);

-- Users can insert their own wallets
CREATE POLICY "Users can insert own wallets" ON wallets
    FOR INSERT WITH CHECK (auth.uid()::text = user_id);

-- Users can update their own wallets
CREATE POLICY "Users can update own wallets" ON wallets
    FOR UPDATE USING (auth.uid()::text = user_id);

-- Users can delete their own wallets
CREATE POLICY "Users can delete own wallets" ON wallets
    FOR DELETE USING (auth.uid()::text = user_id);

-- Categories table policies
CREATE POLICY "Users can view own categories" ON categories
    FOR SELECT USING (auth.uid()::text = user_id);

CREATE POLICY "Users can insert own categories" ON categories
    FOR INSERT WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "Users can update own categories" ON categories
    FOR UPDATE USING (auth.uid()::text = user_id);

CREATE POLICY "Users can delete own categories" ON categories
    FOR DELETE USING (auth.uid()::text = user_id);

-- Transactions table policies
CREATE POLICY "Users can view own transactions" ON transactions
    FOR SELECT USING (auth.uid()::text = user_id);

CREATE POLICY "Users can insert own transactions" ON transactions
    FOR INSERT WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "Users can update own transactions" ON transactions
    FOR UPDATE USING (auth.uid()::text = user_id);

CREATE POLICY "Users can delete own transactions" ON transactions
    FOR DELETE USING (auth.uid()::text = user_id);

-- Budgets table policies
CREATE POLICY "Users can view own budgets" ON budgets
    FOR SELECT USING (auth.uid()::text = user_id);

CREATE POLICY "Users can insert own budgets" ON budgets
    FOR INSERT WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "Users can update own budgets" ON budgets
    FOR UPDATE USING (auth.uid()::text = user_id);

CREATE POLICY "Users can delete own budgets" ON budgets
    FOR DELETE USING (auth.uid()::text = user_id);

-- Savings Goals table policies
CREATE POLICY "Users can view own savings goals" ON savings_goals
    FOR SELECT USING (auth.uid()::text = user_id);

CREATE POLICY "Users can insert own savings goals" ON savings_goals
    FOR INSERT WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "Users can update own savings goals" ON savings_goals
    FOR UPDATE USING (auth.uid()::text = user_id);

CREATE POLICY "Users can delete own savings goals" ON savings_goals
    FOR DELETE USING (auth.uid()::text = user_id);

-- Debts table policies
CREATE POLICY "Users can view own debts" ON debts
    FOR SELECT USING (auth.uid()::text = user_id);

CREATE POLICY "Users can insert own debts" ON debts
    FOR INSERT WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "Users can update own debts" ON debts
    FOR UPDATE USING (auth.uid()::text = user_id);

CREATE POLICY "Users can delete own debts" ON debts
    FOR DELETE USING (auth.uid()::text = user_id);

-- Telegram Accounts table policies
CREATE POLICY "Users can view own telegram accounts" ON telegram_accounts
    FOR SELECT USING (auth.uid()::text = user_id);

CREATE POLICY "Users can insert own telegram accounts" ON telegram_accounts
    FOR INSERT WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "Users can update own telegram accounts" ON telegram_accounts
    FOR UPDATE USING (auth.uid()::text = user_id);

CREATE POLICY "Users can delete own telegram accounts" ON telegram_accounts
    FOR DELETE USING (auth.uid()::text = user_id);

-- Split Bills table policies
CREATE POLICY "Users can view own split bills" ON split_bills
    FOR SELECT USING (auth.uid()::text = user_id);

CREATE POLICY "Users can insert own split bills" ON split_bills
    FOR INSERT WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "Users can update own split bills" ON split_bills
    FOR UPDATE USING (auth.uid()::text = user_id);

CREATE POLICY "Users can delete own split bills" ON split_bills
    FOR DELETE USING (auth.uid()::text = user_id);

-- Function to automatically create user profile when a new user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, clerk_user_id, email, name)
  VALUES (
    new.id::text,
    new.id::text,
    new.email,
    COALESCE(new.first_name || ' ' || new.last_name, new.email)
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to automatically create user profile
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create default categories for new users
CREATE OR REPLACE FUNCTION public.create_default_categories_for_user(user_id_param TEXT)
RETURNS VOID AS $$
BEGIN
  INSERT INTO public.categories (user_id, name, emoji, color, is_default)
  VALUES
    (user_id_param, 'Makanan & Minuman', '🍽️', '#FF6B6B', true),
    (user_id_param, 'Transportasi', '🚗', '#4ECDC4', true),
    (user_id_param, 'Belanja', '🛍️', '#45B7D1', true),
    (user_id_param, 'Hiburan', '🎮', '#FFA07A', true),
    (user_id_param, 'Tagihan', '📄', '#98D8C8', true),
    (user_id_param, 'Kesehatan', '💊', '#F7DC6F', true),
    (user_id_param, 'Pendidikan', '📚', '#BB8FCE', true),
    (user_id_param, 'Gaji', '💰', '#52C41A', true),
    (user_id_param, 'Hadiah', '🎁', '#FF1493', true),
    (user_id_param, 'Lainnya', '📌', '#9E9E9E', true);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create default categories when user is created
CREATE OR REPLACE TRIGGER create_default_categories_trigger
  AFTER INSERT ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.create_default_categories_for_user(new.id);

-- Function to update wallet balance after transaction
CREATE OR REPLACE FUNCTION public.update_wallet_balance_after_transaction()
RETURNS TRIGGER AS $$
BEGIN
  -- Update source wallet balance (for expense and transfer)
  IF OLD.type IN ('expense', 'transfer') AND OLD.from_wallet_id IS NOT NULL THEN
    UPDATE public.wallets
    SET balance = balance + OLD.amount, updated_at = NOW()
    WHERE id = OLD.from_wallet_id;
  END IF;

  -- Update destination wallet balance (for income and transfer)
  IF OLD.type IN ('income', 'transfer') AND OLD.to_wallet_id IS NOT NULL THEN
    UPDATE public.wallets
    SET balance = balance - OLD.amount, updated_at = NOW()
    WHERE id = OLD.to_wallet_id;
  END IF;

  RETURN OLD;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for balance updates
CREATE TRIGGER update_balance_after_transaction_delete
  AFTER DELETE ON public.transactions
  FOR EACH ROW EXECUTE FUNCTION public.update_wallet_balance_after_transaction();

-- Function to validate wallet balance before transaction
CREATE OR REPLACE FUNCTION public.validate_wallet_balance()
RETURNS TRIGGER AS $$
DECLARE
  current_balance DECIMAL(15,2);
BEGIN
  -- Check balance for expense transactions
  IF NEW.type = 'expense' AND NEW.from_wallet_id IS NOT NULL THEN
    SELECT balance INTO current_balance FROM public.wallets WHERE id = NEW.from_wallet_id;

    IF current_balance < NEW.amount THEN
      RAISE EXCEPTION 'Insufficient balance in wallet';
    END IF;
  END IF;

  -- Check balance for transfer transactions
  IF NEW.type = 'transfer' AND NEW.from_wallet_id IS NOT NULL THEN
    SELECT balance INTO current_balance FROM public.wallets WHERE id = NEW.from_wallet_id;

    IF current_balance < NEW.amount THEN
      RAISE EXCEPTION 'Insufficient balance in wallet for transfer';
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for balance validation
CREATE TRIGGER validate_balance_before_transaction
  BEFORE INSERT OR UPDATE ON public.transactions
  FOR EACH ROW EXECUTE FUNCTION public.validate_wallet_balance();

-- Function to update wallet balance after transaction (INSERT/UPDATE)
CREATE OR REPLACE FUNCTION public.update_wallet_balance_after_transaction_insert()
RETURNS TRIGGER AS $$
BEGIN
  -- Decrease source wallet balance (for expense and transfer)
  IF NEW.type IN ('expense', 'transfer') AND NEW.from_wallet_id IS NOT NULL THEN
    UPDATE public.wallets
    SET balance = balance - NEW.amount, updated_at = NOW()
    WHERE id = NEW.from_wallet_id;
  END IF;

  -- Increase destination wallet balance (for income and transfer)
  IF NEW.type IN ('income', 'transfer') AND NEW.to_wallet_id IS NOT NULL THEN
    UPDATE public.wallets
    SET balance = balance + NEW.amount, updated_at = NOW()
    WHERE id = NEW.to_wallet_id;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for balance updates (INSERT/UPDATE)
CREATE TRIGGER update_balance_after_transaction_insert
  AFTER INSERT OR UPDATE ON public.transactions
  FOR EACH ROW EXECUTE FUNCTION public.update_wallet_balance_after_transaction_insert();