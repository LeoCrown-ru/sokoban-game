-- Create profiles table
CREATE TABLE public.profiles (
  id uuid NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  username text UNIQUE NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  PRIMARY KEY (id)
);

-- Enable RLS for profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public profiles are viewable by everyone." ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert their own profile." ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile." ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Create a trigger to automatically create a profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, username)
  VALUES (new.id, new.raw_user_meta_data->>'username');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Create levels table
CREATE TABLE public.levels (
  level_id integer PRIMARY KEY,
  level_name text NOT NULL,
  width integer NOT NULL,
  height integer NOT NULL,
  map_string text NOT NULL,
  targets_json text NOT NULL
);

-- Enable RLS for levels
ALTER TABLE public.levels ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Levels are viewable by everyone." ON public.levels FOR SELECT USING (true);
-- No insert/update policy for anonymous, only read

-- Create records table
CREATE TABLE public.records (
  record_id serial PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  level_id integer NOT NULL REFERENCES public.levels(level_id) ON DELETE CASCADE,
  min_steps integer NOT NULL,
  finish_time timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE (user_id, level_id)
);

-- Enable RLS for records
ALTER TABLE public.records ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Records are viewable by everyone." ON public.records FOR SELECT USING (true);
CREATE POLICY "Users can insert their own records." ON public.records FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own records." ON public.records FOR UPDATE USING (auth.uid() = user_id);

-- Insert Level 1
INSERT INTO public.levels (level_id, level_name, width, height, map_string, targets_json) VALUES
(1, '第一关：初出茅庐', 8, 8, 
 '[[1,1,1,1,1,1,1,1],[1,0,0,0,0,0,0,1],[1,0,4,3,2,0,0,1],[1,0,0,0,0,0,0,1],[1,1,1,1,1,1,1,1],[0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0]]',
 '[[2,2]]'
);

-- Insert Level 2
INSERT INTO public.levels (level_id, level_name, width, height, map_string, targets_json) VALUES
(2, '第二关：小试牛刀', 8, 8, 
 '[[1,1,1,1,1,1,1,1],[1,0,0,1,0,0,0,1],[1,0,2,3,0,4,0,1],[1,0,0,1,0,4,0,1],[1,1,1,1,3,0,0,1],[0,0,0,1,0,0,0,1],[0,0,0,1,1,1,1,1],[0,0,0,0,0,0,0,0]]',
 '[[2,5],[3,5]]'
);

-- Insert Level 3
INSERT INTO public.levels (level_id, level_name, width, height, map_string, targets_json) VALUES
(3, '第三关：进阶挑战', 8, 8, 
 '[[1,1,1,1,1,1,1,1],[1,0,0,0,0,0,0,1],[1,0,1,1,0,1,0,1],[1,0,4,3,2,3,4,1],[1,0,1,1,0,1,0,1],[1,0,0,0,0,0,0,1],[1,1,1,1,1,1,1,1],[0,0,0,0,0,0,0,0]]',
 '[[3,2],[3,6]]'
);
