import type {Route} from './+types/_index';

export const meta: Route.MetaFunction = () => {
  return [{title: 'Home'}];
};

export default function Home() {
  return (
    <div className="home">
      {/* Home page content will be added here */}
    </div>
  );
}
