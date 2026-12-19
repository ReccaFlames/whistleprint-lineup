# Deploying Lineup to the homelab

The app is a static site: GitHub Actions builds an Nginx image and publishes it
to the public GitHub Container Registry. Flux deploys that image from the
homelab repository. Cloudflare Tunnel routes the public hostname to the
existing Traefik ingress. The app has no server-side state, API, or deployment
secrets.

## 1. Publish the app image

On the primary Mac, check the lineup repo's worktree and include the reviewed
Milestone 5 changes along with `Dockerfile`, `.dockerignore`,
`deploy/nginx.conf`, and `.github/workflows/publish-container.yml`. Run the
project checks, then commit and push to `main`:

```bash
npm run lint
npm run build
git status --short
git add .dockerignore Dockerfile .github/workflows/publish-container.yml \
  deploy/nginx.conf docs/deployment/homelab.md \
  docs/lineup/technical-design.md src/App.css src/App.tsx \
  src/assets/icons/download.svg src/lineup/Pitch.tsx src/lineup/pngExport.ts
git commit -m "Prepare lineup for homelab deployment"
git push origin main
```

GitHub Actions publishes both `latest` and an immutable
`main-<run number>-<commit sha>` tag as
`ghcr.io/reccaflames/whistleprint-lineup`. Wait for the **Publish lineup
container** workflow to succeed:

<https://github.com/ReccaFlames/whistleprint-lineup/actions>

The first GHCR package is private by default. Open the package page, choose
**Package settings**, then change visibility to **Public** so the cluster can
pull without a registry credential:

<https://github.com/users/ReccaFlames/packages/container/package/whistleprint-lineup>

## 2. Merge the homelab configuration

The prepared changes are on the `lineup-deployment` branch of the homelab
clone. From the primary Mac's clone (the path below on this computer), review
the diff, then commit and push that branch:

```bash
cd /Users/pjozwik/Hackathon/homelab
git status --short --branch
git diff --check
git add apps/lineup clusters/homelab/apps.yaml scripts/deploy-lineup.sh
git commit -m "Deploy lineup app to homelab"
git push -u origin lineup-deployment
```

Open a pull request from `lineup-deployment` into `main` and merge it. Flux
only syncs `main`. The manifests add a restricted `lineup` namespace, a
non-root static Nginx deployment, a ClusterIP service, a Traefik Ingress, and
a network policy allowing only Traefik pods in `kube-system` to reach the
web container. Flux watches the public GHCR image and updates the pinned tag
in `clusters/homelab/apps.yaml` automatically.

## 3. Add the public hostname

In the Cloudflare dashboard, go to **Networking → Tunnels**, select the
existing **homelab** tunnel, open **Routes**, and choose **Add route → Published
application**. Set:

| Field | Value |
| --- | --- |
| Hostname | `lineup.whistleprint.dev` |
| Service URL | `http://traefik.kube-system.svc.cluster.local:80` |

Save the route. Cloudflare creates the tunnel DNS record automatically; do not
add a separate DNS record. The zone's existing **Always Use HTTPS** setting
continues to provide the public HTTPS URL.

## 4. Verify from the secondary Mac

After the PR is merged, update the homelab clone on the secondary Mac:

```bash
cd ~/Hackathon/homelab
git switch main
git pull --ff-only origin main
bash scripts/deploy-lineup.sh
```

The wizard opens the relevant GitHub and Cloudflare pages, then can trigger a
Flux reconciliation and run the read-only cluster and HTTPS checks. It does
not store credentials or change repository files.

Alternatively, make sure Tailscale is connected and verify the cluster
context and Flux reconciliation manually:

```bash
export KUBECONFIG="$HOME/.kube/homelab.yaml"
kubectl get nodes
flux reconcile kustomization flux-system -n flux-system --with-source
kubectl -n flux-system get kustomization lineup
kubectl -n lineup rollout status deployment/lineup --timeout=2m
kubectl -n lineup get pods,services,ingress
curl --fail --show-error --head https://lineup.whistleprint.dev
```

The HTTP check should return `200`. Open the URL in a browser and confirm the
editor works on desktop and phone. Browser drafts are origin-specific, so a
draft saved at `localhost` will not appear on `lineup.whistleprint.dev`.

If the pod is in `ImagePullBackOff`, confirm the GitHub Actions run succeeded
and the GHCR package is public. Image tags are updated by Flux; before making
later homelab commits, pull `main` first because Flux's image automation also
pushes updates to that branch.
