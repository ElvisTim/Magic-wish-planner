-- Create families table
CREATE TABLE public.families (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  plan_active boolean DEFAULT false NOT NULL,
  plan_expires_at timestamptz
);

-- Enable RLS
ALTER TABLE public.families ENABLE ROW LEVEL SECURITY;

-- Create children table
CREATE TABLE public.children (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id uuid REFERENCES public.families(id) ON DELETE CASCADE NOT NULL,
  display_name text NOT NULL,
  age int,
  interests text,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE public.children ENABLE ROW LEVEL SECURITY;

-- Create wishlist_items table
CREATE TABLE public.wishlist_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id uuid REFERENCES public.families(id) ON DELETE CASCADE NOT NULL,
  child_id uuid REFERENCES public.children(id) ON DELETE CASCADE NOT NULL,
  raw_text text NOT NULL,
  status text DEFAULT 'pending' NOT NULL CHECK (status IN ('pending', 'purchased', 'rejected')),
  notes_parent text,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE public.wishlist_items ENABLE ROW LEVEL SECURITY;

-- Create chat_sessions table
CREATE TABLE public.chat_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id uuid REFERENCES public.families(id) ON DELETE CASCADE NOT NULL,
  child_id uuid REFERENCES public.children(id) ON DELETE CASCADE,
  role text NOT NULL,
  message_user text,
  message_assistant text,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE public.chat_sessions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for families
CREATE POLICY "Users can view their own family"
  ON public.families
  FOR SELECT
  USING (auth.jwt() ->> 'email' = email);

CREATE POLICY "Users can update their own family"
  ON public.families
  FOR UPDATE
  USING (auth.jwt() ->> 'email' = email);

-- RLS Policies for children
CREATE POLICY "Users can view their own children"
  ON public.children
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.families
      WHERE families.id = children.family_id
      AND families.email = auth.jwt() ->> 'email'
    )
  );

CREATE POLICY "Users can insert their own children"
  ON public.children
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.families
      WHERE families.id = children.family_id
      AND families.email = auth.jwt() ->> 'email'
    )
  );

CREATE POLICY "Users can update their own children"
  ON public.children
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.families
      WHERE families.id = children.family_id
      AND families.email = auth.jwt() ->> 'email'
    )
  );

-- RLS Policies for wishlist_items
CREATE POLICY "Users can view their own wishlist items"
  ON public.wishlist_items
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.families
      WHERE families.id = wishlist_items.family_id
      AND families.email = auth.jwt() ->> 'email'
    )
  );

CREATE POLICY "Users can insert their own wishlist items"
  ON public.wishlist_items
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.families
      WHERE families.id = wishlist_items.family_id
      AND families.email = auth.jwt() ->> 'email'
    )
  );

CREATE POLICY "Users can update their own wishlist items"
  ON public.wishlist_items
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.families
      WHERE families.id = wishlist_items.family_id
      AND families.email = auth.jwt() ->> 'email'
    )
  );

-- RLS Policies for chat_sessions
CREATE POLICY "Users can view their own chat sessions"
  ON public.chat_sessions
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.families
      WHERE families.id = chat_sessions.family_id
      AND families.email = auth.jwt() ->> 'email'
    )
  );

CREATE POLICY "Users can insert their own chat sessions"
  ON public.chat_sessions
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.families
      WHERE families.id = chat_sessions.family_id
      AND families.email = auth.jwt() ->> 'email'
    )
  );