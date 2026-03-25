-- CleanStride Supabase Schema

-- 1. Create a table for Public User Profiles
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL PRIMARY KEY,
  display_name TEXT,
  avatar_url TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- Enable RLS for profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public profiles are viewable by everyone" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Trigger to automatically create profile on sign up
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- 2. Create Groups Table
CREATE TABLE public.walk_groups (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  invite_code TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);
ALTER TABLE public.walk_groups ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Groups viewable by members" ON public.walk_groups FOR SELECT USING (true);
CREATE POLICY "Anyone authenticated can create groups" ON public.walk_groups FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- 3. Group Members (Join Table)
CREATE TABLE public.group_members (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  group_id UUID REFERENCES public.walk_groups(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()),
  UNIQUE(group_id, user_id)
);
ALTER TABLE public.group_members ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Group members visible to everyone" ON public.group_members FOR SELECT USING (true);
CREATE POLICY "Users can join groups" ON public.group_members FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 4. Walk Sessions
CREATE TABLE public.walk_sessions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT DEFAULT 'Walk',
  start_time TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()),
  end_time TIMESTAMP WITH TIME ZONE,
  steps INTEGER DEFAULT 0,
  distance_km NUMERIC DEFAULT 0,
  avg_pace_min_per_km NUMERIC DEFAULT 0,
  synced_to_group BOOLEAN DEFAULT false
);
ALTER TABLE public.walk_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Walk sessions viewable by everyone" ON public.walk_sessions FOR SELECT USING (true);
CREATE POLICY "Users can create their own sessions" ON public.walk_sessions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own sessions" ON public.walk_sessions FOR UPDATE USING (auth.uid() = user_id);

-- 5. Route Points (Store polyline data)
CREATE TABLE public.route_points (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  session_id UUID REFERENCES public.walk_sessions(id) ON DELETE CASCADE,
  lat NUMERIC NOT NULL,
  lng NUMERIC NOT NULL,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);
ALTER TABLE public.route_points ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Route points viewable by everyone" ON public.route_points FOR SELECT USING (true);
CREATE POLICY "Users can insert route points for own sessions" ON public.route_points FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.walk_sessions WHERE id = session_id AND user_id = auth.uid())
);
