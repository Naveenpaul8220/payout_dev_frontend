sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/m/Input",
    "sap/m/DatePicker",
    "sap/m/ComboBox",
    "sap/m/Label",
    "sap/ui/core/ListItem",
    "sap/m/HBox",
    "sap/ui/core/HTML",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/BusyIndicator",
    "sap/m/MessageBox",
    "payoutdev/model/formatter",
  ],
  function (
    Controller,
    Input,
    DatePicker,
    ComboBox,
    Label,
    ListItem,
    HBox,
    HTML,
    JSONModel,
    BusyIndicator,
    MessageBox,
    Formatter
  ) {
    "use strict";

    return Controller.extend("payoutdev.controller.workflow_stageconfigure", {
      formatter: Formatter,

      onInit: function () {
        // var oModelApi = this.getOwnerComponent().getModel("globalModel");
        // this.URL = oModelApi.getData().API;

        this.globalModel = this.getOwnerComponent().getModel("globalModel");

        // Set the URL from the global model
        this.URL = this.globalModel.URL;
        this.oGlobalWFModel =
          this.getOwnerComponent().getModel("oGlobalWFModel");

        // this.oRouter = sap.ui.core.UIComponent.getRouterFor(this).getRoute("Routeworkflow_stageconfigure");
        // this.oRouter.attachMatched(this.onObjectMatched, this);
        // this.oRouter = this.getOwnerComponent().getRouter();

        var router = sap.ui.core.UIComponent.getRouterFor(this).getRoute(
          "Routeworkflow_stageconfigure"
        );
        router.attachMatched(this.onObjectMatched, this);

        var oModel = new sap.ui.model.json.JSONModel({
          isParallel: false,
          isLimitUsers: false,
        });
        this.getView().setModel(oModel);
        // var router = sap.ui.core.UIComponent.getRouterFor(this).getRoute("RouteView3");
        // router.attachMatched(this.onObjectMatched, this);
        this.onUpdateStepInputMaxValue();
      },

      onObjectMatched() {
        this.wfid = this.getOwnerComponent()
          .getModel("oGlobalWFModel")
          .getProperty("/selectedWorkflowId");
        this.getWFNo();
        // var savebutton = this.byId("saveStage")
        // var updatebutton = this.byId("updateStage")
        // if (this.wfid) {
        //     savebutton.setVisible(false)
        //     updatebutton.setVisible(true)
        // }
        // else{
        //     savebutton.setVisible(true)
        //     updatebutton.setVisible(false)
        // }
      },
      onAfterRendering() {
        // this.onNameChange();
      },

      getWFNo: function () {
        if (this.wfid != undefined) {
          this.getWFStage();
        } else {
            this.getView().byId("stageName").setValue("");
            this.getView().byId("stageDesc").setValue("");
            this.onNameChange();
        }
      },

      getWFStage() {
        var that = this;
        BusyIndicator.show();
        jQuery.ajax({
          type: "GET",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          contentType: "application/json",
          url: this.URL + "/get_wf_staged?wf_id=" + this.wfid,
          success: function (data) {
            BusyIndicator.hide();
            that.byId("stageName").setValue(data.name);
            that.byId("stageDesc").setValue(data.description)
            // that
            //   .getOwnerComponent()
            //   .getModel("oGlobalWFModel")
            //   .setProperty("/wf_stage", data);
            that
              .getOwnerComponent()
              .getModel("oGlobalWFModel")
              .setProperty("/approvers", data.approvers);

            var oModel = that.getView().getModel();
            oModel.setProperty("/isParallel", data.flow_config === "par");
            oModel.setProperty("/isLimitUsers", data.users === "limit");
            oModel.setProperty("/tot_approvers", parseInt(data.tot_approvers));
            oModel.setProperty("/priority", data.priority);
            that.onNameChange();
          },
          error: function (error) {
            BusyIndicator.hide();
            MessageBox.error(
              "Failed to fetch workflow data. " + error.responseText
            );
          },
        });
      },

      onRefreshApproversPress: function () {
        // Get the selected approvers model
        var oGlobalWFModel =
          this.getOwnerComponent().getModel("oGlobalWFModel");

        if (oGlobalWFModel) {
          // Refresh the model to update the table's content
          oGlobalWFModel.refresh(true);
        }
        this.onUpdateStepInputMaxValue();
      },

      handleClose: function () {
        this.getView()
          .getModel("layoutMod")
          .setProperty("/layout", "OneColumn");
        this.getOwnerComponent().getRouter().navTo("Routeworkflow_node");
      },

      handleAddApproversPress: function () {
        this.getView()
          .getModel("layoutMod")
          .setProperty("/layout", "ThreeColumnsMidExpanded");
        this.getOwnerComponent()
          .getRouter()
          .navTo("Routeworkflow_addapprovers");
        this.onUpdateStepInputMaxValue();
      },

      handleSave: function () {
        // Extract values from the input fields

        var stageName = this.byId("stageName").getValue();
        var stageDesc = this.byId("stageDesc").getValue();

        console.log("wfid", this.wfid);
        // Get Approvers data from the Table
        var oTable = this.byId("tableApprovers");
        var approvers = oTable.getItems().map(function (item) {
          var context = item.getBindingContext("oGlobalWFModel");
          var name = context.getProperty("name"); // Assuming name is a simple string or object
          var email = context.getProperty("mail"); // Adjust the property name if needed

          return {
            name: name, // Provide a fallback if name is undefined
            mail: email, // Provide a fallback if email is undefined
            role: "", // Add appropriate logic for fetching roles
          };
        });

        // Flow configuration and user limit selection
        var flowConfig = this.byId("sequenceSwitch").getState() ? "par" : "seg";
        var users = this.byId("limitUsersSwitch").getState() ? "limit" : "all";

        // Total approvers (only if approvers HBox is visible)
        // var totalApprovers = this.byId("approversHBox").getVisible()
        //     ? this.byId("stepInputApprovers").getValue()
        //     : null;

        var totalApprovers = approvers.length;

        // Priority selection based on index
        var selectedPriorityIndex = this.byId("priority1").getSelectedIndex();
        var priority = ["low", "medium", "high"][selectedPriorityIndex];

        // Static and generated values
        var wfId = this.wfid; // Workflow ID, can be dynamic as per your requirement
        var createdBy = this.globalModel.userinfoo; // Placeholder, replace with actual user info
        var createdAt = new Date().toISOString(); // Generate the current timestamp

        // Construct the JSON object
        var data = {
          wf_id: wfId,
          name: stageName,
          description: stageDesc,
          approvers: approvers,
          flow_config: flowConfig,
          users: users,
          tot_approvers: totalApprovers,
          priority: priority,
          created_by: createdBy,
          created_at: createdAt,
        };

        this.saveWfStage(data);
        var oNameInput = this.byId("stageName");
        var sName = oNameInput.getValue();

        // Check if the "Name" field is empty
        if (!sName) {
          oNameInput.setValueState("Error");
          oNameInput.setValueStateText("Name is required");
          sap.m.MessageToast.show("Please enter a Name."); // Optional: Show a toast message
          return;
        }

        // If the validation is successful, proceed with the save logic
        oNameInput.setValueState("None");
      },

      saveWfStage: function (data) {
        var that = this;
        BusyIndicator.show();

        jQuery.ajax({
          type: "POST",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          data: JSON.stringify(data),
          contentType: "application/json",
          url: this.URL + "/wf_insert_stage",
          dataType: "json",
          async: true,
          success: function (data) {
            BusyIndicator.hide();
            MessageBox.success(data.message);
            that.getView().byId("stageName").setValue("");
            that.getView().byId("stageDesc").setValue("");
            that.handleClose();
          },
          error: function (error) {
            MessageBox.error(error.responseText);
            BusyIndicator.hide();
          },
        });
      },

      handleUpdate: function () {
        // Extract values from the input fields
        var stageName = this.byId("stageName").getValue();
        var stageDesc = this.byId("stageDesc").getValue();
        var oNameInput = this.byId("stageName");
        var sName = oNameInput.getValue();

        // Check if the "Name" field is empty
        if (!sName) {
          oNameInput.setValueState("Error");
          oNameInput.setValueStateText("Name is required");
          sap.m.MessageToast.show("Please enter a Name."); // Optional: Show a toast message
          return;
        }

        // If the validation is successful, proceed with the update logic
        oNameInput.setValueState("None");
        // Get Approvers data from the Table
        var oTable = this.byId("tableApprovers");
        var approvers = oTable.getItems().map(function (item) {
          var context = item.getBindingContext("oGlobalWFModel");
          var name = context.getProperty("name"); // Assuming name is a simple string or object
          var email = context.getProperty("mail"); // Adjust the property name if needed

          return {
            name: name, // Provide a fallback if name is undefined
            mail: email, // Provide a fallback if email is undefined
            role: "", // Add appropriate logic for fetching roles
          };
        });

        // Flow configuration and user limit selection
        var flowConfig = this.byId("sequenceSwitch").getState() ? "par" : "seg";
        var users = this.byId("limitUsersSwitch").getState() ? "limit" : "all";

        // Total approvers (only if approvers HBox is visible)
        var totalApprovers = approvers.length;
        // this.byId("approversHBox").getVisible()
        //   ? this.byId("stepInputApprovers").getValue()
        //   : null;

        // Priority selection based on index
        var selectedPriorityIndex = this.byId("priority1").getSelectedIndex();
        var priority = ["low", "medium", "high"][selectedPriorityIndex];

        // Static and generated values
        var wfId = this.wfid; // Workflow ID, can be dynamic as per your requirement
        var createdBy = this.globalModel.userinfoo; // Placeholder, replace with actual user info
        var createdAt = new Date().toISOString(); // Generate the current timestamp

        // Construct the JSON object
        var data = {
          wf_id: wfId,
          name: stageName,
          description: stageDesc,
          approvers: approvers,
          flow_config: flowConfig,
          users: users,
          tot_approvers: totalApprovers,
          priority: priority,
          updated_by: createdBy,
        };

        this.updateWfStage(data);
      },

      updateWfStage: function (data) {
        var that = this;
        BusyIndicator.show();

        jQuery.ajax({
          type: "POST",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          data: JSON.stringify(data),
          contentType: "application/json",
          url: this.URL + "/wf_update_stage",
          dataType: "json",
          async: true,
          success: function (data) {
            BusyIndicator.hide();
            MessageBox.success(data.message);
            that.handleClose();
          },
          error: function (error) {
            MessageBox.error(error.responseText);
            BusyIndicator.hide();
          },
        });
      },

      onComboBoxChange: function (oEvent) {
        var oComboBox = this.byId("idComboBoxSuccess");
        var sSelectedKey = oComboBox.getSelectedKey();

        var oVBox = this.byId("idVBox");

        oVBox.removeAllItems();

        if (sSelectedKey === "staticdue") {
          var oInput = new Input({
            placeholder: "Enter duration",
          });

          var oStaticComboBox = new ComboBox({
            items: [
              new ListItem({ key: "minutes", text: "Minutes" }),
              new ListItem({ key: "hours", text: "Hours" }),
              new ListItem({ key: "days", text: "Days" }),
              new ListItem({ key: "months", text: "Months" }),
              new ListItem({ key: "years", text: "Years" }),
            ],
          });

          var oSpacer = new HTML({
            content: "<div style='width: 20px;'></div>",
          });

          var oHBox = new HBox({
            items: [oInput, oSpacer, oStaticComboBox],
          });

          oVBox.addItem(
            new Label({
              text: "After the task was created, it is due in or on:",
            })
          );
          oVBox.addItem(oHBox);
        } else if (sSelectedKey === "referencedue") {
          var oDatePicker = new DatePicker();

          oVBox.addItem(new Label({ text: "Select Reference Date" }));
          oVBox.addItem(oDatePicker);
        }
      },

      onSequenceSwitchChange: function (oEvent) {
        var bState = oEvent.getParameter("state");
        var oModel = this.getView().getModel();
        oModel.setProperty("/isParallel", bState);

        if (!bState) {
          oModel.setProperty("/isLimitUsers", false);
        }
      },

      onLimitUsersSwitchChange: function (oEvent) {
        var bState = oEvent.getParameter("state");
        var oModel = this.getView().getModel();
        oModel.setProperty("/isLimitUsers", bState);
      },

      onDeletePress: function (oEvent) {
        // Get the button that was pressed
        var oButton = oEvent.getSource();
        // Get the item (row) that contains the button
        var oItem = oButton.getParent();
        // Get the binding context of the item
        var oContext = oItem.getBindingContext("oGlobalWFModel");

        if (oContext) {
          // Get the path of the item
          var sPath = oContext.getPath();
          // Get the index of the item to be removed
          var aPathParts = sPath.split("/");
          var iIndex = parseInt(aPathParts[aPathParts.length - 1], 10);

          // Get the model
          var oModel = this.getView().getModel("oGlobalWFModel");
          // Get the current data from the model
          var aData = oModel.getProperty("/approvers");

          // Remove the item from the array
          if (iIndex >= 0 && iIndex < aData.length) {
            aData.splice(iIndex, 1);
            // Update the model with the modified array
            oModel.setProperty("/approvers", aData);
          }
        }
        this.onUpdateStepInputMaxValue();
      },
      onNameChange: function () {
        var sValue = this.getView().byId("stageName").getValue();

        var oSaveButton = this.byId("saveStage");
        var oUpdateButton = this.byId("updateStage");

        if (sValue == "") {
          oSaveButton.setVisible(true);
          oUpdateButton.setVisible(false);
        } else {
          oSaveButton.setVisible(false);
          oUpdateButton.setVisible(true);
        }
      },
      onUpdateStepInputMaxValue: function () {
        var oTable = this.byId("tableApprovers");
        var oStepInput = this.byId("stepInputApprovers");

        // Get the number of rows in the table
        var iRowCount = oTable.getItems().length;

        // Set the maximum value based on the number of rows
        var iMaxValue = iRowCount > 0 ? iRowCount : 0;

        // Set the max and min values for StepInput
        oStepInput.setMax(iMaxValue);
        oStepInput.setMin(0); // Ensure the minimum value is 0

        // Ensure the current value is within the allowed range
        if (oStepInput.getValue() < 0) {
          oStepInput.setValue(0);
        } else if (oStepInput.getValue() > iMaxValue) {
          oStepInput.setValue(iMaxValue);
        }
      },
    });
  }
);
