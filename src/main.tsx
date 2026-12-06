import { connect } from "datocms-plugin-sdk";
import "datocms-react-ui/styles.css";
import ConfigScreen from "./entrypoints/ConfigScreen";
import { render } from "./utils/render";
import AiSeoPanel from "./entrypoints/AiSeoPanel";

connect({
	renderConfigScreen(ctx) {
		return render(<ConfigScreen ctx={ctx} />);
	},

	// WHERE the panel appears: only on Blog Post records
	itemFormSidebarPanels(model) {
		if(model.attributes.api_key !== 'blog_post') return [];
		return [{ id: 'aiSeo', label: 'AI SEO ASSISTANT', startOpen:true }];
	},

	// What the panel shows
	renderItemFormSidebarPanel(panelId,ctx) {
		if(panelId == 'aiSeo'){
			render(<AiSeoPanel ctx={ctx} />);
		}
	},
});
