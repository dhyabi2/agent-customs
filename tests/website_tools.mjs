/**
 * A copy of a network file whose front agent lists every website action of a manifest.
 *
 * Since the kit's toolbox update, an agent gets only the website actions its tools list
 * names, each through a toolbox agent the build adds. Tests that add an action, such as
 * place_order, add its toolbox agent here as the build would.
 *
 * :param config: The network file, as built.
 * :param frontAgent: The name of the agent that calls the actions.
 * :param siteManifest: The manifest whose actions.agentTools the agent gets.
 * :return: The new network file.
 */
export function withWebsiteTools(config, frontAgent, siteManifest) {
  const copy = structuredClone(config);
  const front = copy.tools.find((tool) => tool.name === frontAgent);
  for (const action of siteManifest.actions?.agentTools || []) {
    const name = `website_${action}`;
    if (!copy.tools.some((tool) => tool.name === name)) copy.tools.push({ name, toolbox: name });
    if (!front.tools.includes(name)) front.tools.push(name);
  }
  return copy;
}
