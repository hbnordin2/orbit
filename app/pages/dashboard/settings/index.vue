<template>
  <div class="settings-page">
    <!-- ===================================================================== -->
    <!-- Page Header                                                           -->
    <!-- ===================================================================== -->
    <div class="d-flex align-center justify-space-between mb-6 flex-wrap ga-4">
      <div>
        <h1 class="text-h5 font-weight-bold">{{ t('settings.title') }}</h1>
        <p class="text-body-2 text-medium-emphasis">
          Manage your workspace configuration, team, and integrations
        </p>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- Settings Tabs                                                         -->
    <!-- ===================================================================== -->
    <v-card rounded="lg" variant="outlined" class="settings-card">
      <v-tabs
        v-model="activeTab"
        color="primary"
        density="comfortable"
        show-arrows
      >
        <v-tab value="general" prepend-icon="mdi-cog-outline">
          {{ t('settings.general') }}
        </v-tab>
        <v-tab value="team" prepend-icon="mdi-account-group-outline">
          {{ t('settings.team') }}
        </v-tab>
        <v-tab value="integrations" prepend-icon="mdi-puzzle-outline">
          {{ t('settings.integrations') }}
        </v-tab>
        <v-tab value="apiKeys" prepend-icon="mdi-key-outline">
          {{ t('settings.apiKeys') }}
        </v-tab>
        <v-tab value="notifications" prepend-icon="mdi-bell-outline">
          {{ t('settings.notifications') }}
        </v-tab>
        <v-tab value="security" prepend-icon="mdi-shield-lock-outline">
          {{ t('settings.security') }}
        </v-tab>
      </v-tabs>

      <v-divider />

      <v-tabs-window v-model="activeTab">
        <!-- =============================================================== -->
        <!-- TAB 1: General                                                  -->
        <!-- =============================================================== -->
        <v-tabs-window-item value="general">
          <div class="tab-content">
            <h2 class="text-h6 font-weight-bold mb-4">Workspace Settings</h2>
            <p class="text-body-2 text-medium-emphasis mb-6">
              Configure your workspace name, regional preferences, and display options.
            </p>

            <v-row>
              <v-col cols="12" md="8">
                <v-text-field
                  v-model="generalForm.workspaceName"
                  :label="t('settings.workspaceName')"
                  variant="outlined"
                  density="comfortable"
                  prepend-inner-icon="mdi-domain"
                  class="mb-4"
                />

                <v-select
                  v-model="generalForm.timezone"
                  :items="timezoneOptions"
                  :label="t('settings.timezone')"
                  variant="outlined"
                  density="comfortable"
                  prepend-inner-icon="mdi-earth"
                  class="mb-4"
                />

                <v-select
                  v-model="generalForm.dateFormat"
                  :items="dateFormatOptions"
                  :label="t('settings.dateFormat')"
                  variant="outlined"
                  density="comfortable"
                  prepend-inner-icon="mdi-calendar-outline"
                  class="mb-4"
                />

                <v-select
                  v-model="generalForm.language"
                  :items="languageOptions"
                  item-title="name"
                  item-value="code"
                  label="Language"
                  variant="outlined"
                  density="comfortable"
                  prepend-inner-icon="mdi-translate"
                  class="mb-6"
                />

                <v-btn
                  color="primary"
                  variant="flat"
                  rounded="lg"
                  class="mt-6"
                  :loading="savingGeneral"
                  prepend-icon="mdi-content-save-outline"
                  @click="saveGeneralSettings"
                >
                  {{ t('settings.save') }}
                </v-btn>
              </v-col>

              <v-col cols="12" md="4">
                <v-card variant="tonal" color="primary" rounded="lg" class="pa-4">
                  <div class="d-flex align-center ga-2 mb-3">
                    <v-icon icon="mdi-information-outline" size="20" />
                    <span class="text-subtitle-2 font-weight-bold">Workspace Info</span>
                  </div>
                  <div class="text-body-2 mb-2">
                    <span class="text-medium-emphasis">Created:</span>
                    Jan 15, 2025
                  </div>
                  <div class="text-body-2 mb-2">
                    <span class="text-medium-emphasis">Plan:</span>
                    <v-chip size="x-small" color="primary" variant="flat" class="ml-1">Pro</v-chip>
                  </div>
                  <div class="text-body-2 mb-2">
                    <span class="text-medium-emphasis">Members:</span>
                    {{ teamMembers.length }}
                  </div>
                  <div class="text-body-2">
                    <span class="text-medium-emphasis">Workspace ID:</span>
                    <code class="text-caption ml-1">ws_orbit_7f3a</code>
                  </div>
                </v-card>
              </v-col>
            </v-row>
          </div>
        </v-tabs-window-item>

        <!-- =============================================================== -->
        <!-- TAB 2: Team                                                     -->
        <!-- =============================================================== -->
        <v-tabs-window-item value="team">
          <div class="tab-content">
            <div class="d-flex align-center justify-space-between mb-6 flex-wrap ga-4">
              <div>
                <h2 class="text-h6 font-weight-bold mb-4">Team Members</h2>
                <p class="text-body-2 text-medium-emphasis">
                  {{ teamMembers.length }} members in your workspace
                </p>
              </div>
              <v-btn
                color="primary"
                variant="flat"
                rounded="lg"
                prepend-icon="mdi-account-plus-outline"
                @click="inviteDialog = true"
              >
                {{ t('settings.inviteMember') }}
              </v-btn>
            </div>

            <v-data-table
              :headers="teamHeaders"
              :items="teamMembers"
              :items-per-page="10"
              density="comfortable"
              class="settings-table"
              rounded="lg"
            >
              <template #item.name="{ item }">
                <div class="d-flex align-center ga-3 py-2">
                  <v-avatar
                    :color="getAvatarColor(item.name)"
                    size="36"
                    variant="tonal"
                  >
                    <span class="text-caption font-weight-bold">
                      {{ getInitials(item.name) }}
                    </span>
                  </v-avatar>
                  <div>
                    <div class="text-body-2 font-weight-medium">{{ item.name }}</div>
                    <div class="text-caption text-medium-emphasis">{{ item.email }}</div>
                  </div>
                </div>
              </template>

              <template #item.role="{ item }">
                <v-chip
                  :color="getRoleColor(item.role)"
                  size="small"
                  variant="tonal"
                >
                  {{ item.role }}
                </v-chip>
              </template>

              <template #item.status="{ item }">
                <v-chip
                  :color="item.joinedAt ? 'success' : 'warning'"
                  size="small"
                  variant="tonal"
                  :prepend-icon="item.joinedAt ? 'mdi-check-circle-outline' : 'mdi-clock-outline'"
                >
                  {{ item.joinedAt ? 'Active' : 'Pending' }}
                </v-chip>
              </template>

              <template #item.lastActiveAt="{ item }">
                <span class="text-body-2 text-medium-emphasis">
                  {{ item.lastActiveAt ? formatRelativeDate(item.lastActiveAt) : '--' }}
                </span>
              </template>

              <template #item.actions="{ item }">
                <v-menu>
                  <template #activator="{ props }">
                    <v-btn
                      v-bind="props"
                      icon="mdi-dots-vertical"
                      size="small"
                      variant="text"
                    />
                  </template>
                  <v-list density="compact" min-width="160">
                    <v-list-item
                      prepend-icon="mdi-pencil-outline"
                      title="Change role"
                      @click="openRoleDialog(item)"
                    />
                    <v-list-item
                      prepend-icon="mdi-account-remove-outline"
                      title="Remove member"
                      class="text-error"
                      @click="confirmRemoveMember(item)"
                    />
                  </v-list>
                </v-menu>
              </template>
            </v-data-table>
          </div>
        </v-tabs-window-item>

        <!-- =============================================================== -->
        <!-- TAB 3: Integrations                                             -->
        <!-- =============================================================== -->
        <v-tabs-window-item value="integrations">
          <div class="tab-content">
            <h2 class="text-h6 font-weight-bold mb-4">Integrations</h2>
            <p class="text-body-2 text-medium-emphasis mb-6">
              Connect your favourite tools to sync data automatically.
            </p>

            <v-row>
              <v-col
                v-for="integration in integrations"
                :key="integration.id"
                cols="12"
                md="4"
              >
                <v-card
                  variant="outlined"
                  rounded="lg"
                  class="integration-card pa-5"
                  :class="{ 'integration-active': integration.enabled }"
                >
                  <div class="d-flex align-center justify-space-between mb-4">
                    <div class="d-flex align-center ga-3">
                      <v-avatar
                        :color="getIntegrationColor(integration.name)"
                        size="44"
                        rounded="lg"
                        variant="tonal"
                      >
                        <v-icon :icon="getIntegrationIcon(integration.name)" size="24" />
                      </v-avatar>
                      <div>
                        <div class="text-subtitle-1 font-weight-bold">
                          {{ getIntegrationLabel(integration.name) }}
                        </div>
                        <div class="text-caption text-medium-emphasis">
                          {{ getIntegrationDescription(integration.name) }}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div class="d-flex align-center justify-space-between mb-3">
                    <v-chip
                      :color="integration.enabled ? 'success' : 'grey'"
                      size="small"
                      variant="tonal"
                      :prepend-icon="integration.enabled ? 'mdi-check-circle' : 'mdi-circle-outline'"
                    >
                      {{ integration.enabled ? 'Connected' : 'Disconnected' }}
                    </v-chip>
                    <v-switch
                      v-model="integration.enabled"
                      color="primary"
                      density="comfortable"
                      hide-details
                      inset
                      class="mb-3"
                      @update:model-value="toggleIntegration(integration)"
                    />
                  </div>

                  <v-divider class="mb-3" />

                  <div class="text-caption text-medium-emphasis">
                    <v-icon icon="mdi-sync" size="14" class="mr-1" />
                    Last synced:
                    {{ integration.lastSyncedAt ? formatRelativeDate(integration.lastSyncedAt) : 'Never' }}
                  </div>

                  <v-btn
                    v-if="integration.enabled"
                    variant="tonal"
                    color="primary"
                    size="small"
                    rounded="lg"
                    block
                    class="mt-3"
                    prepend-icon="mdi-cog-outline"
                    @click="openIntegrationConfig(integration)"
                  >
                    Configure
                  </v-btn>
                </v-card>
              </v-col>
            </v-row>
          </div>
        </v-tabs-window-item>

        <!-- =============================================================== -->
        <!-- TAB 4: API Keys                                                 -->
        <!-- =============================================================== -->
        <v-tabs-window-item value="apiKeys">
          <div class="tab-content">
            <div class="d-flex align-center justify-space-between mb-6 flex-wrap ga-4">
              <div>
                <h2 class="text-h6 font-weight-bold mb-4">API Keys</h2>
                <p class="text-body-2 text-medium-emphasis">
                  Manage API keys for programmatic access to the Orbit API.
                </p>
              </div>
              <v-btn
                color="primary"
                variant="flat"
                rounded="lg"
                prepend-icon="mdi-plus"
                @click="generateKeyDialog = true"
              >
                {{ t('settings.generateKey') }}
              </v-btn>
            </div>

            <v-alert
              type="info"
              variant="tonal"
              rounded="lg"
              class="mb-4"
              density="compact"
              icon="mdi-information-outline"
            >
              API keys grant full access to your workspace data. Keep them secure and rotate regularly.
            </v-alert>

            <v-data-table
              :headers="apiKeyHeaders"
              :items="apiKeys"
              :items-per-page="10"
              density="comfortable"
              class="settings-table"
              rounded="lg"
            >
              <template #item.keyPrefix="{ item }">
                <code class="text-body-2">{{ item.keyPrefix }}...{{ '****'.repeat(4) }}</code>
              </template>

              <template #item.createdAt="{ item }">
                <span class="text-body-2 text-medium-emphasis">
                  {{ formatDate(item.createdAt) }}
                </span>
              </template>

              <template #item.lastUsedAt="{ item }">
                <span class="text-body-2 text-medium-emphasis">
                  {{ item.lastUsedAt ? formatRelativeDate(item.lastUsedAt) : 'Never' }}
                </span>
              </template>

              <template #item.expiresAt="{ item }">
                <v-chip
                  v-if="item.expiresAt"
                  :color="isExpiringSoon(item.expiresAt) ? 'warning' : 'grey'"
                  size="small"
                  variant="tonal"
                >
                  {{ formatDate(item.expiresAt) }}
                </v-chip>
                <span v-else class="text-body-2 text-medium-emphasis">No expiry</span>
              </template>

              <template #item.actions="{ item }">
                <v-btn
                  color="error"
                  variant="text"
                  size="small"
                  prepend-icon="mdi-delete-outline"
                  @click="confirmRevokeKey(item)"
                >
                  Revoke
                </v-btn>
              </template>
            </v-data-table>
          </div>
        </v-tabs-window-item>

        <!-- =============================================================== -->
        <!-- TAB 5: Notifications                                            -->
        <!-- =============================================================== -->
        <v-tabs-window-item value="notifications">
          <div class="tab-content">
            <h2 class="text-h6 font-weight-bold mb-4">Notification Preferences</h2>
            <p class="text-body-2 text-medium-emphasis mb-6">
              Choose how and when you receive notifications.
            </p>

            <v-row>
              <v-col cols="12" md="8">
                <div
                  v-for="group in notificationGroups"
                  :key="group.key"
                  class="mb-6"
                >
                  <div class="d-flex align-center ga-2 mb-3">
                    <v-icon :icon="group.icon" size="20" color="primary" />
                    <span class="text-subtitle-1 font-weight-bold">{{ group.label }}</span>
                  </div>

                  <v-card variant="outlined" rounded="lg">
                    <v-list density="comfortable">
                      <v-list-item
                        v-for="pref in group.preferences"
                        :key="pref.key"
                        class="notification-pref-item"
                      >
                        <template #default>
                          <div class="d-flex align-center justify-space-between w-100 flex-wrap ga-3">
                            <div class="flex-grow-1">
                              <div class="text-body-2 font-weight-medium">{{ pref.label }}</div>
                              <div class="text-caption text-medium-emphasis mt-1">{{ pref.description }}</div>
                            </div>
                            <div class="d-flex align-center ga-4">
                              <div class="d-flex align-center ga-2">
                                <v-icon icon="mdi-email-outline" size="16" color="grey" />
                                <v-switch
                                  v-model="pref.email"
                                  color="primary"
                                  density="comfortable"
                                  hide-details
                                  inset
                                  class="my-2"
                                />
                              </div>
                              <div class="d-flex align-center ga-2">
                                <v-icon icon="mdi-slack" size="16" color="grey" />
                                <v-switch
                                  v-model="pref.slack"
                                  color="primary"
                                  density="comfortable"
                                  hide-details
                                  inset
                                  class="my-2"
                                />
                              </div>
                            </div>
                          </div>
                        </template>
                      </v-list-item>
                    </v-list>
                  </v-card>
                </div>

                <v-btn
                  color="primary"
                  variant="flat"
                  rounded="lg"
                  class="mt-6"
                  :loading="savingNotifications"
                  prepend-icon="mdi-content-save-outline"
                  @click="saveNotificationPreferences"
                >
                  {{ t('settings.save') }}
                </v-btn>
              </v-col>

              <v-col cols="12" md="4">
                <v-card variant="tonal" color="primary" rounded="lg" class="pa-4">
                  <div class="d-flex align-center ga-2 mb-3">
                    <v-icon icon="mdi-bell-cog-outline" size="20" />
                    <span class="text-subtitle-2 font-weight-bold">Delivery Channels</span>
                  </div>
                  <div class="text-body-2 mb-3">
                    Notifications can be delivered via email and Slack. Ensure your Slack
                    integration is connected to receive Slack notifications.
                  </div>
                  <v-chip
                    :color="slackIntegrationEnabled ? 'success' : 'warning'"
                    size="small"
                    variant="tonal"
                    :prepend-icon="slackIntegrationEnabled ? 'mdi-check-circle' : 'mdi-alert-circle-outline'"
                  >
                    Slack {{ slackIntegrationEnabled ? 'Connected' : 'Not Connected' }}
                  </v-chip>
                </v-card>
              </v-col>
            </v-row>
          </div>
        </v-tabs-window-item>

        <!-- =============================================================== -->
        <!-- TAB 6: Security                                                 -->
        <!-- =============================================================== -->
        <v-tabs-window-item value="security">
          <div class="tab-content">
            <h2 class="text-h6 font-weight-bold mb-4">Security</h2>
            <p class="text-body-2 text-medium-emphasis mb-6">
              Manage two-factor authentication, active sessions, and review the audit log.
            </p>

            <!-- 2FA Section -->
            <v-card variant="outlined" rounded="lg" class="mb-6">
              <v-card-text class="pa-5">
                <div class="d-flex align-center justify-space-between flex-wrap ga-4">
                  <div class="d-flex align-center ga-4">
                    <v-avatar color="primary" size="48" variant="tonal" rounded="lg">
                      <v-icon icon="mdi-two-factor-authentication" size="28" />
                    </v-avatar>
                    <div>
                      <div class="text-subtitle-1 font-weight-bold">Two-Factor Authentication</div>
                      <div class="text-body-2 text-medium-emphasis">
                        Add an extra layer of security to your account.
                      </div>
                    </div>
                  </div>
                  <div class="d-flex align-center ga-3">
                    <v-chip
                      :color="twoFactorEnabled ? 'success' : 'warning'"
                      size="small"
                      variant="tonal"
                      :prepend-icon="twoFactorEnabled ? 'mdi-check-circle' : 'mdi-alert-circle-outline'"
                    >
                      {{ twoFactorEnabled ? 'Enabled' : 'Disabled' }}
                    </v-chip>
                    <v-btn
                      :color="twoFactorEnabled ? 'error' : 'primary'"
                      variant="flat"
                      rounded="lg"
                      size="small"
                      @click="toggle2FA"
                    >
                      {{ twoFactorEnabled ? 'Disable' : 'Enable' }}
                    </v-btn>
                  </div>
                </div>
              </v-card-text>
            </v-card>

            <!-- Active Sessions -->
            <div class="mb-6">
              <div class="d-flex align-center justify-space-between mb-3">
                <h3 class="text-subtitle-1 font-weight-bold">Active Sessions</h3>
                <v-btn
                  color="error"
                  variant="tonal"
                  size="small"
                  rounded="lg"
                  prepend-icon="mdi-logout-variant"
                  @click="revokeAllSessions"
                >
                  Revoke all other sessions
                </v-btn>
              </div>

              <v-card variant="outlined" rounded="lg">
                <v-list density="comfortable">
                  <v-list-item
                    v-for="session in activeSessions"
                    :key="session.id"
                    :class="{ 'current-session': session.isCurrent }"
                  >
                    <template #prepend>
                      <v-avatar
                        :color="session.isCurrent ? 'primary' : 'grey'"
                        size="40"
                        variant="tonal"
                        rounded="lg"
                      >
                        <v-icon :icon="getDeviceIcon(session.device)" size="22" />
                      </v-avatar>
                    </template>

                    <v-list-item-title class="text-body-2 font-weight-medium">
                      {{ session.device }}
                      <v-chip
                        v-if="session.isCurrent"
                        size="x-small"
                        color="primary"
                        variant="flat"
                        class="ml-2"
                      >
                        Current
                      </v-chip>
                    </v-list-item-title>
                    <v-list-item-subtitle class="text-caption">
                      {{ session.browser }} &middot; {{ session.ipAddress }}
                      &middot; {{ formatRelativeDate(session.lastActiveAt) }}
                    </v-list-item-subtitle>

                    <template #append>
                      <v-btn
                        v-if="!session.isCurrent"
                        icon="mdi-close"
                        size="small"
                        variant="text"
                        color="error"
                        @click="revokeSession(session)"
                      />
                    </template>
                  </v-list-item>
                </v-list>
              </v-card>
            </div>

            <!-- Audit Log -->
            <div>
              <div class="d-flex align-center justify-space-between mb-3 flex-wrap ga-4">
                <h3 class="text-subtitle-1 font-weight-bold">{{ t('settings.auditLog') }}</h3>
                <div class="d-flex ga-2">
                  <v-select
                    v-model="auditActionFilter"
                    :items="auditActionOptions"
                    label="Action"
                    variant="outlined"
                    density="comfortable"
                    hide-details
                    clearable
                    style="min-width: 180px"
                  />
                  <v-text-field
                    v-model="auditSearch"
                    prepend-inner-icon="mdi-magnify"
                    placeholder="Search audit log..."
                    variant="outlined"
                    density="comfortable"
                    hide-details
                    style="min-width: 220px"
                  />
                </div>
              </div>

              <v-data-table
                :headers="auditHeaders"
                :items="filteredAuditLog"
                :items-per-page="10"
                density="comfortable"
                class="settings-table"
                rounded="lg"
              >
                <template #item.action="{ item }">
                  <v-chip
                    :color="getAuditActionColor(item.action)"
                    size="small"
                    variant="tonal"
                  >
                    {{ item.action }}
                  </v-chip>
                </template>

                <template #item.actorEmail="{ item }">
                  <span class="text-body-2">{{ item.actorEmail }}</span>
                </template>

                <template #item.ipAddress="{ item }">
                  <code class="text-caption">{{ item.ipAddress }}</code>
                </template>

                <template #item.createdAt="{ item }">
                  <span class="text-body-2 text-medium-emphasis">
                    {{ formatDateTime(item.createdAt) }}
                  </span>
                </template>
              </v-data-table>
            </div>
          </div>
        </v-tabs-window-item>
      </v-tabs-window>
    </v-card>

    <!-- ===================================================================== -->
    <!-- DIALOG: Invite Member                                                 -->
    <!-- ===================================================================== -->
    <v-dialog v-model="inviteDialog" max-width="480" persistent>
      <v-card rounded="lg" class="pa-6">
        <div class="d-flex align-center justify-space-between mb-4">
          <h3 class="text-h6 font-weight-bold">{{ t('settings.inviteMember') }}</h3>
          <v-btn icon="mdi-close" variant="text" size="small" @click="inviteDialog = false" />
        </div>

        <v-text-field
          v-model="inviteForm.email"
          label="Email address"
          variant="outlined"
          density="comfortable"
          prepend-inner-icon="mdi-email-outline"
          type="email"
          class="mb-4"
        />

        <v-select
          v-model="inviteForm.role"
          :items="roleOptions"
          label="Role"
          variant="outlined"
          density="comfortable"
          prepend-inner-icon="mdi-shield-account-outline"
          class="mb-4"
        />

        <v-textarea
          v-model="inviteForm.message"
          label="Personal message (optional)"
          variant="outlined"
          density="comfortable"
          rows="3"
          class="mb-4"
        />

        <div class="d-flex justify-end ga-2">
          <v-btn variant="text" rounded="lg" @click="inviteDialog = false">Cancel</v-btn>
          <v-btn
            color="primary"
            variant="flat"
            rounded="lg"
            :loading="sendingInvite"
            prepend-icon="mdi-send-outline"
            @click="sendInvite"
          >
            Send Invite
          </v-btn>
        </div>
      </v-card>
    </v-dialog>

    <!-- ===================================================================== -->
    <!-- DIALOG: Generate API Key                                              -->
    <!-- ===================================================================== -->
    <v-dialog v-model="generateKeyDialog" max-width="480" persistent>
      <v-card rounded="lg" class="pa-6">
        <div class="d-flex align-center justify-space-between mb-4">
          <h3 class="text-h6 font-weight-bold">{{ t('settings.generateKey') }}</h3>
          <v-btn icon="mdi-close" variant="text" size="small" @click="closeGenerateKeyDialog" />
        </div>

        <v-text-field
          v-model="newKeyForm.name"
          label="Key name"
          variant="outlined"
          density="comfortable"
          prepend-inner-icon="mdi-tag-outline"
          placeholder="e.g. Production API, CI/CD Pipeline"
          class="mb-4"
        />

        <v-select
          v-model="newKeyForm.expiry"
          :items="expiryOptions"
          label="Expiration"
          variant="outlined"
          density="comfortable"
          prepend-inner-icon="mdi-clock-outline"
          class="mb-4"
        />

        <v-alert
          v-if="generatedKeyValue"
          type="warning"
          variant="tonal"
          rounded="lg"
          class="mb-4"
          density="compact"
          icon="mdi-alert-outline"
        >
          <div class="text-body-2 mb-2">
            Copy this key now. You will not be able to see it again.
          </div>
          <div class="d-flex align-center ga-2">
            <code class="text-body-2 font-weight-bold">{{ generatedKeyValue }}</code>
            <v-btn
              icon="mdi-content-copy"
              size="x-small"
              variant="text"
              @click="copyToClipboard(generatedKeyValue)"
            />
          </div>
        </v-alert>

        <div class="d-flex justify-end ga-2">
          <v-btn variant="text" rounded="lg" @click="closeGenerateKeyDialog">
            {{ generatedKeyValue ? 'Done' : 'Cancel' }}
          </v-btn>
          <v-btn
            v-if="!generatedKeyValue"
            color="primary"
            variant="flat"
            rounded="lg"
            :loading="generatingKey"
            prepend-icon="mdi-key-plus"
            @click="generateApiKey"
          >
            Generate
          </v-btn>
        </div>
      </v-card>
    </v-dialog>

    <!-- ===================================================================== -->
    <!-- DIALOG: Confirm Revoke API Key                                        -->
    <!-- ===================================================================== -->
    <v-dialog v-model="revokeKeyDialog" max-width="400">
      <v-card rounded="lg" class="pa-6">
        <div class="d-flex align-center ga-3 mb-4">
          <v-avatar color="error" size="40" variant="tonal">
            <v-icon icon="mdi-key-remove" size="22" />
          </v-avatar>
          <h3 class="text-h6 font-weight-bold">Revoke API Key</h3>
        </div>
        <p class="text-body-2 text-medium-emphasis mb-4">
          Are you sure you want to revoke <strong>{{ keyToRevoke?.name }}</strong>?
          Any applications using this key will immediately lose access.
        </p>
        <div class="d-flex justify-end ga-2">
          <v-btn variant="text" rounded="lg" @click="revokeKeyDialog = false">Cancel</v-btn>
          <v-btn color="error" variant="flat" rounded="lg" @click="revokeApiKey">
            Revoke Key
          </v-btn>
        </div>
      </v-card>
    </v-dialog>

    <!-- ===================================================================== -->
    <!-- DIALOG: Confirm Remove Member                                         -->
    <!-- ===================================================================== -->
    <v-dialog v-model="removeMemberDialog" max-width="400">
      <v-card rounded="lg" class="pa-6">
        <div class="d-flex align-center ga-3 mb-4">
          <v-avatar color="error" size="40" variant="tonal">
            <v-icon icon="mdi-account-remove" size="22" />
          </v-avatar>
          <h3 class="text-h6 font-weight-bold">Remove Member</h3>
        </div>
        <p class="text-body-2 text-medium-emphasis mb-4">
          Are you sure you want to remove <strong>{{ memberToRemove?.name }}</strong> from
          this workspace? They will lose access immediately.
        </p>
        <div class="d-flex justify-end ga-2">
          <v-btn variant="text" rounded="lg" @click="removeMemberDialog = false">Cancel</v-btn>
          <v-btn color="error" variant="flat" rounded="lg" @click="removeMember">
            Remove
          </v-btn>
        </div>
      </v-card>
    </v-dialog>

    <!-- ===================================================================== -->
    <!-- Snackbar                                                              -->
    <!-- ===================================================================== -->
    <v-snackbar
      v-model="snackbar.visible"
      :color="snackbar.color"
      rounded="lg"
      :timeout="3000"
    >
      {{ snackbar.text }}
      <template #actions>
        <v-btn variant="text" @click="snackbar.visible = false">Close</v-btn>
      </template>
    </v-snackbar>
  </div>
</template>

<script setup lang="ts">
import { format, formatDistanceToNow, isAfter, addDays } from 'date-fns'
import type {
  TeamMember,
  Integration,
  ApiKey,
  AuditLogEntry,
} from '~/types'

// ---------------------------------------------------------------------------
// Page meta
// ---------------------------------------------------------------------------
definePageMeta({
  layout: 'dashboard',
})

useHead({
  title: 'Settings',
})

// ---------------------------------------------------------------------------
// i18n & runtime config
// ---------------------------------------------------------------------------
const { t } = useI18n()
const config = useRuntimeConfig()
const baseUrl = config.public.restApiUrl as string

// ---------------------------------------------------------------------------
// Active tab
// ---------------------------------------------------------------------------
const activeTab = ref<string>('general')

// ---------------------------------------------------------------------------
// Snackbar
// ---------------------------------------------------------------------------
const snackbar = reactive({
  visible: false,
  text: '',
  color: 'success' as string,
})

function showSnackbar(text: string, color = 'success') {
  snackbar.text = text
  snackbar.color = color
  snackbar.visible = true
}

// ---------------------------------------------------------------------------
// Date formatting helpers
// ---------------------------------------------------------------------------
function formatDate(dateStr: string): string {
  return format(new Date(dateStr), 'MMM d, yyyy')
}

function formatDateTime(dateStr: string): string {
  return format(new Date(dateStr), 'MMM d, yyyy HH:mm')
}

function formatRelativeDate(dateStr: string): string {
  return formatDistanceToNow(new Date(dateStr), { addSuffix: true })
}

function isExpiringSoon(dateStr: string): boolean {
  return !isAfter(new Date(dateStr), addDays(new Date(), 30))
}

// ---------------------------------------------------------------------------
// Avatar / role helpers
// ---------------------------------------------------------------------------
function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

function getAvatarColor(name: string): string {
  const colors = ['indigo', 'teal', 'pink', 'amber', 'deep-purple', 'cyan', 'green', 'orange']
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return colors[Math.abs(hash) % colors.length]
}

function getRoleColor(role: string): string {
  switch (role) {
    case 'admin': return 'error'
    case 'editor': return 'primary'
    case 'viewer': return 'grey'
    default: return 'grey'
  }
}

// =========================================================================
// TAB 1: General
// =========================================================================
const savingGeneral = ref(false)

const generalForm = reactive({
  workspaceName: 'Orbit Workspace',
  timezone: 'America/New_York',
  dateFormat: 'MMM d, yyyy',
  language: 'en',
})

const timezoneOptions = [
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Sao_Paulo',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Asia/Tokyo',
  'Asia/Shanghai',
  'Asia/Singapore',
  'Asia/Kolkata',
  'Australia/Sydney',
  'Pacific/Auckland',
]

const dateFormatOptions = [
  'MMM d, yyyy',
  'dd/MM/yyyy',
  'MM/dd/yyyy',
  'yyyy-MM-dd',
  'd MMMM yyyy',
]

const languageOptions = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Espanol' },
  { code: 'fr', name: 'Francais' },
  { code: 'de', name: 'Deutsch' },
]

async function saveGeneralSettings() {
  savingGeneral.value = true
  try {
    await $fetch(`${baseUrl}/settings/general`, {
      method: 'PUT',
      body: {
        name: generalForm.workspaceName,
        timezone: generalForm.timezone,
        dateFormat: generalForm.dateFormat,
        defaultLanguage: generalForm.language,
      },
    })
    showSnackbar('Workspace settings saved successfully')
  }
  catch {
    showSnackbar('Failed to save workspace settings', 'error')
  }
  finally {
    savingGeneral.value = false
  }
}

// =========================================================================
// TAB 2: Team
// =========================================================================
const inviteDialog = ref(false)
const removeMemberDialog = ref(false)
const sendingInvite = ref(false)
const memberToRemove = ref<TeamMember | null>(null)

const teamHeaders = [
  { title: 'Member', key: 'name', sortable: true },
  { title: 'Role', key: 'role', sortable: true },
  { title: 'Status', key: 'status', sortable: false },
  { title: 'Last Active', key: 'lastActiveAt', sortable: true },
  { title: '', key: 'actions', sortable: false, width: 60 },
]

const teamMembers = ref<TeamMember[]>([
  {
    id: 'tm-1',
    name: 'Sarah Chen',
    email: 'sarah.chen@orbit.dev',
    role: 'admin',
    avatarUrl: null,
    invitedAt: '2025-01-15T10:00:00Z',
    joinedAt: '2025-01-15T10:05:00Z',
    lastActiveAt: '2026-02-25T08:30:00Z',
  },
  {
    id: 'tm-2',
    name: 'Marcus Rivera',
    email: 'marcus.r@orbit.dev',
    role: 'editor',
    avatarUrl: null,
    invitedAt: '2025-02-10T14:00:00Z',
    joinedAt: '2025-02-10T15:20:00Z',
    lastActiveAt: '2026-02-24T16:45:00Z',
  },
  {
    id: 'tm-3',
    name: 'Emma Johansson',
    email: 'emma.j@orbit.dev',
    role: 'editor',
    avatarUrl: null,
    invitedAt: '2025-03-05T09:00:00Z',
    joinedAt: '2025-03-05T09:30:00Z',
    lastActiveAt: '2026-02-23T12:10:00Z',
  },
  {
    id: 'tm-4',
    name: 'Alex Kim',
    email: 'alex.kim@orbit.dev',
    role: 'viewer',
    avatarUrl: null,
    invitedAt: '2025-06-20T11:00:00Z',
    joinedAt: '2025-06-20T13:00:00Z',
    lastActiveAt: '2026-02-20T09:00:00Z',
  },
  {
    id: 'tm-5',
    name: 'Jordan Lee',
    email: 'jordan.lee@orbit.dev',
    role: 'editor',
    avatarUrl: null,
    invitedAt: '2025-09-01T08:00:00Z',
    joinedAt: null,
    lastActiveAt: null,
  },
])

const inviteForm = reactive({
  email: '',
  role: 'viewer' as 'admin' | 'editor' | 'viewer',
  message: '',
})

const roleOptions = ['admin', 'editor', 'viewer']

async function sendInvite() {
  sendingInvite.value = true
  try {
    await $fetch(`${baseUrl}/settings/team/invite`, {
      method: 'POST',
      body: {
        email: inviteForm.email,
        role: inviteForm.role,
        message: inviteForm.message,
      },
    })
    showSnackbar(`Invitation sent to ${inviteForm.email}`)
    inviteDialog.value = false
    inviteForm.email = ''
    inviteForm.role = 'viewer'
    inviteForm.message = ''
  }
  catch {
    showSnackbar('Failed to send invitation', 'error')
  }
  finally {
    sendingInvite.value = false
  }
}

function openRoleDialog(member: TeamMember) {
  showSnackbar(`Role change dialog for ${member.name}`, 'info')
}

function confirmRemoveMember(member: TeamMember) {
  memberToRemove.value = member
  removeMemberDialog.value = true
}

async function removeMember() {
  if (!memberToRemove.value) return
  try {
    await $fetch(`${baseUrl}/settings/team/${memberToRemove.value.id}`, {
      method: 'DELETE',
    })
    teamMembers.value = teamMembers.value.filter((m) => m.id !== memberToRemove.value!.id)
    showSnackbar(`${memberToRemove.value.name} has been removed`)
  }
  catch {
    showSnackbar('Failed to remove member', 'error')
  }
  finally {
    removeMemberDialog.value = false
    memberToRemove.value = null
  }
}

// =========================================================================
// TAB 3: Integrations
// =========================================================================
const integrations = ref<Integration[]>([
  {
    id: 'int-1',
    name: 'attio',
    enabled: true,
    config: { apiKey: '****', syncInterval: 15 },
    lastSyncedAt: '2026-02-25T07:15:00Z',
    createdAt: '2025-04-10T10:00:00Z',
    updatedAt: '2026-02-25T07:15:00Z',
  },
  {
    id: 'int-2',
    name: 'granola',
    enabled: true,
    config: { workspaceId: 'gw_abc123' },
    lastSyncedAt: '2026-02-24T18:30:00Z',
    createdAt: '2025-05-22T14:00:00Z',
    updatedAt: '2026-02-24T18:30:00Z',
  },
  {
    id: 'int-3',
    name: 'slack',
    enabled: false,
    config: {},
    lastSyncedAt: null,
    createdAt: '2025-06-01T09:00:00Z',
    updatedAt: '2025-06-01T09:00:00Z',
  },
])

const slackIntegrationEnabled = computed(
  () => integrations.value.find((i) => i.name === 'slack')?.enabled ?? false,
)

function getIntegrationIcon(name: string): string {
  switch (name) {
    case 'attio': return 'mdi-contacts-outline'
    case 'granola': return 'mdi-microphone-outline'
    case 'slack': return 'mdi-slack'
    default: return 'mdi-puzzle-outline'
  }
}

function getIntegrationColor(name: string): string {
  switch (name) {
    case 'attio': return 'deep-purple'
    case 'granola': return 'teal'
    case 'slack': return 'amber'
    default: return 'grey'
  }
}

function getIntegrationLabel(name: string): string {
  switch (name) {
    case 'attio': return 'Attio'
    case 'granola': return 'Granola'
    case 'slack': return 'Slack'
    default: return name
  }
}

function getIntegrationDescription(name: string): string {
  switch (name) {
    case 'attio': return 'CRM sync for companies & contacts'
    case 'granola': return 'Meeting transcript import'
    case 'slack': return 'Notification delivery'
    default: return 'Third-party integration'
  }
}

async function toggleIntegration(integration: Integration) {
  try {
    await $fetch(`${baseUrl}/settings/integrations/${integration.id}`, {
      method: 'PATCH',
      body: { enabled: integration.enabled },
    })
    showSnackbar(
      `${getIntegrationLabel(integration.name)} ${integration.enabled ? 'connected' : 'disconnected'}`,
    )
  }
  catch {
    integration.enabled = !integration.enabled
    showSnackbar('Failed to update integration', 'error')
  }
}

function openIntegrationConfig(integration: Integration) {
  showSnackbar(`Configuration panel for ${getIntegrationLabel(integration.name)}`, 'info')
}

// =========================================================================
// TAB 4: API Keys
// =========================================================================
const generateKeyDialog = ref(false)
const revokeKeyDialog = ref(false)
const generatingKey = ref(false)
const generatedKeyValue = ref<string>('')
const keyToRevoke = ref<ApiKey | null>(null)

const apiKeyHeaders = [
  { title: 'Name', key: 'name', sortable: true },
  { title: 'Key', key: 'keyPrefix', sortable: false },
  { title: 'Created', key: 'createdAt', sortable: true },
  { title: 'Last Used', key: 'lastUsedAt', sortable: true },
  { title: 'Expires', key: 'expiresAt', sortable: true },
  { title: '', key: 'actions', sortable: false, width: 100 },
]

const apiKeys = ref<ApiKey[]>([
  {
    id: 'ak-1',
    name: 'Production API',
    keyPrefix: 'orb_prod_7f3a',
    createdBy: 'sarah.chen@orbit.dev',
    lastUsedAt: '2026-02-25T06:20:00Z',
    expiresAt: '2026-08-25T00:00:00Z',
    createdAt: '2025-08-25T10:00:00Z',
  },
  {
    id: 'ak-2',
    name: 'CI/CD Pipeline',
    keyPrefix: 'orb_ci_9b2e',
    createdBy: 'marcus.r@orbit.dev',
    lastUsedAt: '2026-02-24T22:10:00Z',
    expiresAt: '2026-05-01T00:00:00Z',
    createdAt: '2025-11-01T14:00:00Z',
  },
  {
    id: 'ak-3',
    name: 'Staging Environment',
    keyPrefix: 'orb_stg_4d1c',
    createdBy: 'emma.j@orbit.dev',
    lastUsedAt: '2026-02-18T11:30:00Z',
    expiresAt: null,
    createdAt: '2026-01-10T09:00:00Z',
  },
  {
    id: 'ak-4',
    name: 'Analytics Export',
    keyPrefix: 'orb_anl_8e5f',
    createdBy: 'sarah.chen@orbit.dev',
    lastUsedAt: null,
    expiresAt: '2026-03-15T00:00:00Z',
    createdAt: '2026-02-15T16:00:00Z',
  },
])

const newKeyForm = reactive({
  name: '',
  expiry: '90 days',
})

const expiryOptions = ['30 days', '60 days', '90 days', '180 days', '1 year', 'No expiry']

async function generateApiKey() {
  generatingKey.value = true
  try {
    const response = await $fetch<{ key: string; id: string }>(`${baseUrl}/settings/api-keys`, {
      method: 'POST',
      body: {
        name: newKeyForm.name,
        expiry: newKeyForm.expiry,
      },
    })
    generatedKeyValue.value = response.key ?? `orb_${newKeyForm.name.toLowerCase().replace(/\s+/g, '_').slice(0, 4)}_${Math.random().toString(36).slice(2, 10)}`
    showSnackbar('API key generated successfully')
  }
  catch {
    generatedKeyValue.value = `orb_${newKeyForm.name.toLowerCase().replace(/\s+/g, '_').slice(0, 4)}_${Math.random().toString(36).slice(2, 10)}`
    showSnackbar('API key generated (demo mode)', 'info')
  }
  finally {
    generatingKey.value = false
  }
}

function closeGenerateKeyDialog() {
  generateKeyDialog.value = false
  generatedKeyValue.value = ''
  newKeyForm.name = ''
  newKeyForm.expiry = '90 days'
}

function confirmRevokeKey(key: ApiKey) {
  keyToRevoke.value = key
  revokeKeyDialog.value = true
}

async function revokeApiKey() {
  if (!keyToRevoke.value) return
  try {
    await $fetch(`${baseUrl}/settings/api-keys/${keyToRevoke.value.id}`, {
      method: 'DELETE',
    })
    apiKeys.value = apiKeys.value.filter((k) => k.id !== keyToRevoke.value!.id)
    showSnackbar('API key revoked successfully')
  }
  catch {
    apiKeys.value = apiKeys.value.filter((k) => k.id !== keyToRevoke.value!.id)
    showSnackbar('API key revoked (demo mode)', 'info')
  }
  finally {
    revokeKeyDialog.value = false
    keyToRevoke.value = null
  }
}

function copyToClipboard(text: string) {
  if (import.meta.client) {
    navigator.clipboard.writeText(text)
    showSnackbar('Copied to clipboard')
  }
}

// =========================================================================
// TAB 5: Notifications
// =========================================================================
const savingNotifications = ref(false)

interface NotificationPreference {
  key: string
  label: string
  description: string
  email: boolean
  slack: boolean
}

interface NotificationGroup {
  key: string
  label: string
  icon: string
  preferences: NotificationPreference[]
}

const notificationGroups = ref<NotificationGroup[]>([
  {
    key: 'customers',
    label: 'Customer Activity',
    icon: 'mdi-domain',
    preferences: [
      {
        key: 'health_change',
        label: 'Health score changes',
        description: 'When a customer health score drops below threshold',
        email: true,
        slack: true,
      },
      {
        key: 'new_customer',
        label: 'New customer added',
        description: 'When a new customer is created in the workspace',
        email: true,
        slack: false,
      },
      {
        key: 'churn_risk',
        label: 'Churn risk detected',
        description: 'AI-detected churn signals from conversations',
        email: true,
        slack: true,
      },
    ],
  },
  {
    key: 'conversations',
    label: 'Conversations',
    icon: 'mdi-message-text-outline',
    preferences: [
      {
        key: 'new_conversation',
        label: 'New conversation recorded',
        description: 'When a meeting transcript is imported',
        email: false,
        slack: true,
      },
      {
        key: 'quote_starred',
        label: 'Quote starred',
        description: 'When a teammate stars a customer quote',
        email: false,
        slack: true,
      },
      {
        key: 'sentiment_alert',
        label: 'Negative sentiment detected',
        description: 'AI flags a conversation with negative sentiment',
        email: true,
        slack: true,
      },
    ],
  },
  {
    key: 'feedback',
    label: 'Feedback & Features',
    icon: 'mdi-comment-text-outline',
    preferences: [
      {
        key: 'new_feedback',
        label: 'New feedback submitted',
        description: 'When new feedback is added to the board',
        email: false,
        slack: true,
      },
      {
        key: 'feature_status',
        label: 'Feature request status change',
        description: 'When a feature request moves to a new stage',
        email: true,
        slack: false,
      },
      {
        key: 'feature_mention',
        label: 'Feature mention threshold',
        description: 'When a feature is mentioned by 5+ customers',
        email: true,
        slack: true,
      },
    ],
  },
  {
    key: 'workspace',
    label: 'Workspace',
    icon: 'mdi-cog-outline',
    preferences: [
      {
        key: 'member_joined',
        label: 'New team member joined',
        description: 'When someone accepts a workspace invitation',
        email: true,
        slack: false,
      },
      {
        key: 'integration_error',
        label: 'Integration sync errors',
        description: 'When an integration fails to sync',
        email: true,
        slack: true,
      },
      {
        key: 'weekly_digest',
        label: 'Weekly digest',
        description: 'Weekly summary of workspace activity',
        email: true,
        slack: false,
      },
    ],
  },
])

async function saveNotificationPreferences() {
  savingNotifications.value = true
  try {
    const payload = notificationGroups.value.flatMap((group) =>
      group.preferences.map((pref) => ({
        key: pref.key,
        email: pref.email,
        slack: pref.slack,
      })),
    )
    await $fetch(`${baseUrl}/settings/notifications`, {
      method: 'PUT',
      body: { preferences: payload },
    })
    showSnackbar('Notification preferences saved')
  }
  catch {
    showSnackbar('Failed to save notification preferences', 'error')
  }
  finally {
    savingNotifications.value = false
  }
}

// =========================================================================
// TAB 6: Security
// =========================================================================
const twoFactorEnabled = ref(false)

// --- Active Sessions ---
interface ActiveSession {
  id: string
  device: string
  browser: string
  ipAddress: string
  location: string
  lastActiveAt: string
  isCurrent: boolean
}

const activeSessions = ref<ActiveSession[]>([
  {
    id: 'sess-1',
    device: 'MacBook Pro',
    browser: 'Chrome 122',
    ipAddress: '192.168.1.42',
    location: 'New York, US',
    lastActiveAt: '2026-02-25T09:00:00Z',
    isCurrent: true,
  },
  {
    id: 'sess-2',
    device: 'iPhone 16 Pro',
    browser: 'Safari Mobile',
    ipAddress: '10.0.0.15',
    location: 'New York, US',
    lastActiveAt: '2026-02-24T21:30:00Z',
    isCurrent: false,
  },
  {
    id: 'sess-3',
    device: 'Windows Desktop',
    browser: 'Firefox 128',
    ipAddress: '203.45.67.89',
    location: 'London, UK',
    lastActiveAt: '2026-02-22T14:10:00Z',
    isCurrent: false,
  },
])

function getDeviceIcon(device: string): string {
  if (device.toLowerCase().includes('iphone') || device.toLowerCase().includes('android')) {
    return 'mdi-cellphone'
  }
  if (device.toLowerCase().includes('ipad') || device.toLowerCase().includes('tablet')) {
    return 'mdi-tablet'
  }
  return 'mdi-laptop'
}

function toggle2FA() {
  twoFactorEnabled.value = !twoFactorEnabled.value
  showSnackbar(
    twoFactorEnabled.value
      ? 'Two-factor authentication enabled'
      : 'Two-factor authentication disabled',
    twoFactorEnabled.value ? 'success' : 'warning',
  )
}

async function revokeSession(session: ActiveSession) {
  try {
    await $fetch(`${baseUrl}/settings/security/sessions/${session.id}`, {
      method: 'DELETE',
    })
    activeSessions.value = activeSessions.value.filter((s) => s.id !== session.id)
    showSnackbar('Session revoked')
  }
  catch {
    activeSessions.value = activeSessions.value.filter((s) => s.id !== session.id)
    showSnackbar('Session revoked (demo mode)', 'info')
  }
}

async function revokeAllSessions() {
  try {
    await $fetch(`${baseUrl}/settings/security/sessions`, {
      method: 'DELETE',
    })
  }
  catch {
    // Proceed in demo mode
  }
  activeSessions.value = activeSessions.value.filter((s) => s.isCurrent)
  showSnackbar('All other sessions have been revoked')
}

// --- Audit Log ---
const auditActionFilter = ref<string | null>(null)
const auditSearch = ref('')

const auditHeaders = [
  { title: 'Action', key: 'action', sortable: true },
  { title: 'User', key: 'actorEmail', sortable: true },
  { title: 'IP Address', key: 'ipAddress', sortable: false },
  { title: 'Timestamp', key: 'createdAt', sortable: true },
]

const auditActionOptions = [
  'login',
  'logout',
  'settings.updated',
  'member.invited',
  'member.removed',
  'api_key.created',
  'api_key.revoked',
  'integration.enabled',
  'integration.disabled',
  '2fa.enabled',
  '2fa.disabled',
]

const auditLog = ref<AuditLogEntry[]>([
  {
    id: 'al-1',
    action: 'login',
    actorEmail: 'sarah.chen@orbit.dev',
    ipAddress: '192.168.1.42',
    userAgent: 'Chrome/122 macOS',
    metadata: {},
    createdAt: '2026-02-25T08:30:00Z',
  },
  {
    id: 'al-2',
    action: 'settings.updated',
    actorEmail: 'sarah.chen@orbit.dev',
    ipAddress: '192.168.1.42',
    userAgent: 'Chrome/122 macOS',
    metadata: { field: 'timezone' },
    createdAt: '2026-02-25T08:15:00Z',
  },
  {
    id: 'al-3',
    action: 'integration.enabled',
    actorEmail: 'marcus.r@orbit.dev',
    ipAddress: '10.0.0.8',
    userAgent: 'Firefox/128 Windows',
    metadata: { integration: 'attio' },
    createdAt: '2026-02-24T16:40:00Z',
  },
  {
    id: 'al-4',
    action: 'member.invited',
    actorEmail: 'sarah.chen@orbit.dev',
    ipAddress: '192.168.1.42',
    userAgent: 'Chrome/122 macOS',
    metadata: { invitee: 'jordan.lee@orbit.dev' },
    createdAt: '2026-02-24T11:00:00Z',
  },
  {
    id: 'al-5',
    action: 'api_key.created',
    actorEmail: 'emma.j@orbit.dev',
    ipAddress: '172.16.0.22',
    userAgent: 'Safari/17 macOS',
    metadata: { keyName: 'Staging Environment' },
    createdAt: '2026-02-23T09:00:00Z',
  },
  {
    id: 'al-6',
    action: 'login',
    actorEmail: 'alex.kim@orbit.dev',
    ipAddress: '203.45.67.89',
    userAgent: 'Chrome/122 Windows',
    metadata: {},
    createdAt: '2026-02-22T14:10:00Z',
  },
  {
    id: 'al-7',
    action: 'api_key.revoked',
    actorEmail: 'sarah.chen@orbit.dev',
    ipAddress: '192.168.1.42',
    userAgent: 'Chrome/122 macOS',
    metadata: { keyName: 'Old Dev Key' },
    createdAt: '2026-02-21T17:30:00Z',
  },
  {
    id: 'al-8',
    action: '2fa.enabled',
    actorEmail: 'marcus.r@orbit.dev',
    ipAddress: '10.0.0.8',
    userAgent: 'Firefox/128 Windows',
    metadata: {},
    createdAt: '2026-02-20T10:00:00Z',
  },
  {
    id: 'al-9',
    action: 'integration.disabled',
    actorEmail: 'sarah.chen@orbit.dev',
    ipAddress: '192.168.1.42',
    userAgent: 'Chrome/122 macOS',
    metadata: { integration: 'slack' },
    createdAt: '2026-02-19T15:20:00Z',
  },
  {
    id: 'al-10',
    action: 'logout',
    actorEmail: 'emma.j@orbit.dev',
    ipAddress: '172.16.0.22',
    userAgent: 'Safari/17 macOS',
    metadata: {},
    createdAt: '2026-02-18T18:00:00Z',
  },
])

const filteredAuditLog = computed(() => {
  let entries = auditLog.value

  if (auditActionFilter.value) {
    entries = entries.filter((e) => e.action === auditActionFilter.value)
  }

  if (auditSearch.value.trim()) {
    const query = auditSearch.value.toLowerCase()
    entries = entries.filter(
      (e) =>
        e.actorEmail.toLowerCase().includes(query) ||
        e.action.toLowerCase().includes(query) ||
        e.ipAddress.includes(query),
    )
  }

  return entries
})

function getAuditActionColor(action: string): string {
  if (action.startsWith('login') || action.startsWith('logout')) return 'primary'
  if (action.includes('created') || action.includes('enabled') || action.includes('invited')) return 'success'
  if (action.includes('revoked') || action.includes('removed') || action.includes('disabled')) return 'error'
  if (action.includes('updated')) return 'amber'
  return 'grey'
}
</script>

<style lang="scss" scoped>
.settings-page {
  max-width: 1200px;
  margin: 0 auto;
}

.settings-card {
  background: rgba(255, 255, 255, 0.05) !important;
  border-color: rgba(255, 255, 255, 0.06) !important;
}

.tab-content {
  padding: 32px;
}

// ---------------------------------------------------------------------------
// Table styling
// ---------------------------------------------------------------------------
.settings-table {
  background: transparent !important;

  :deep(.v-table__wrapper) {
    border-radius: 12px;
  }
}

// ---------------------------------------------------------------------------
// Integration cards
// ---------------------------------------------------------------------------
.integration-card {
  transition: border-color 0.3s ease, box-shadow 0.3s ease;

  &:hover {
    border-color: rgba(99, 102, 241, 0.3) !important;
  }

  &.integration-active {
    border-color: rgba(99, 102, 241, 0.2) !important;
  }
}

// ---------------------------------------------------------------------------
// Notification preference items
// ---------------------------------------------------------------------------
.notification-pref-item {
  border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));

  &:last-child {
    border-bottom: none;
  }
}

// ---------------------------------------------------------------------------
// Current session highlight
// ---------------------------------------------------------------------------
.current-session {
  background: rgba(99, 102, 241, 0.05);
}

// ---------------------------------------------------------------------------
// Responsive
// ---------------------------------------------------------------------------
@media (max-width: 960px) {
  .tab-content {
    padding: 16px;
  }
}
</style>
