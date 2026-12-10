/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 99.76340694006309, "KoPercent": 0.23659305993690852};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7761548913043478, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.0, 500, 1500, "see books"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=acecf18a-ceec-40a7-a874-9427e5af78a7"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/2af39b1c-f8d0-425d-ab8f-2a093e6d6640"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/d513ee9a-0fd6-4312-8578-1ec9a88a3fcd"], "isController": false}, {"data": [1.0, 500, 1500, "goToProfile"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/871f2c0e-d485-4e6f-a50b-aaae50280ace"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/1c1f2020-cba4-4cca-abd8-cf1e830b663b"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=3d275f38-7db9-49c0-84ce-8bf13c5d82b5"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [0.9761904761904762, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.65625, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.65625, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.75, 500, 1500, "deleteBooks"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/b2c22981-e047-47de-9d68-00fee09ac96f"], "isController": false}, {"data": [0.9285714285714286, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/c176da17-9d98-43d6-ac01-fd9577a52ea8"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=3a3bf9fa-c070-48f1-90b3-f55316c50591"], "isController": false}, {"data": [0.7380952380952381, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=1c1f2020-cba4-4cca-abd8-cf1e830b663b"], "isController": false}, {"data": [0.023809523809523808, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/d73ddc5e-2962-4e42-bf39-986f6636b4b3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=eb20a84c-64f0-4495-b552-5aee58ae7ded"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/f6b0e756-d797-493e-b677-84a503a41ed6"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=76dabfe2-6458-438c-b03f-6b39c2f4787c"], "isController": false}, {"data": [0.53125, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/02fdeef7-f3c1-49fa-98c6-9b71947ceec3"], "isController": false}, {"data": [0.7647058823529411, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [0.38095238095238093, 500, 1500, "register"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.8, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/3d275f38-7db9-49c0-84ce-8bf13c5d82b5"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=d009f1f4-9f05-456b-9b1d-14393162c261"], "isController": false}, {"data": [0.65625, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=f6b0e756-d797-493e-b677-84a503a41ed6"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.3611111111111111, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.38095238095238093, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/d7d0c508-cbb9-4c0a-b7d4-82b341d827f3"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=d513ee9a-0fd6-4312-8578-1ec9a88a3fcd"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [0.75, 500, 1500, "deleteAccount"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.30952380952380953, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.3416666666666667, 500, 1500, "addBook"], "isController": true}, {"data": [0.9074074074074074, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.49074074074074076, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.9741379310344828, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/acecf18a-ceec-40a7-a874-9427e5af78a7"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/eb20a84c-64f0-4495-b552-5aee58ae7ded"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=b2c22981-e047-47de-9d68-00fee09ac96f"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/5e5751e3-2e6c-4277-92e1-1d2fa3089658"], "isController": false}, {"data": [0.6875, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/84045f2d-b12a-485d-92bd-78bea034e2c7"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=c176da17-9d98-43d6-ac01-fd9577a52ea8"], "isController": false}, {"data": [0.78125, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=02fdeef7-f3c1-49fa-98c6-9b71947ceec3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/e84ee0ed-4282-4703-875b-68bf2098a28a"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/3a3bf9fa-c070-48f1-90b3-f55316c50591"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/d009f1f4-9f05-456b-9b1d-14393162c261"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/76dabfe2-6458-438c-b03f-6b39c2f4787c"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1268, 3, 0.23659305993690852, 426.58596214511005, 134, 3969, 152.0, 1095.0, 1269.6499999999999, 1886.519999999995, 4.922302923490798, 662.6693868872354, 3.589845160236876], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 54, 0, 0.0, 2055.4629629629626, 1620, 2940, 1984.0, 2482.5, 2652.25, 2940.0, 0.24190297003090983, 291.09202899615866, 1.1894350137750302], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=acecf18a-ceec-40a7-a874-9427e5af78a7", 1, 0, 0.0, 447.0, 447, 447, 447.0, 447.0, 447.0, 447.0, 2.237136465324385, 0.4041701621923937, 1.5424007270693512], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/2af39b1c-f8d0-425d-ab8f-2a093e6d6640", 1, 0, 0.0, 508.0, 508, 508, 508.0, 508.0, 508.0, 508.0, 1.968503937007874, 0.6286140501968503, 1.174566313976378], "isController": false}, {"data": ["deleteBook", 12, 0, 0.0, 741.1666666666666, 485, 1419, 563.5, 1405.8, 1419.0, 1419.0, 0.05923439543895155, 0.010701526519732458, 0.04026087814991238], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 12, 0, 0.0, 741.1666666666666, 485, 1419, 563.5, 1405.8, 1419.0, 1419.0, 0.05899414974681677, 0.010658122756993266, 0.040097586156039526], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 17, 0, 0.0, 154.58823529411765, 135, 402, 139.0, 194.7999999999998, 402.0, 402.0, 0.1011098290649125, 0.027054778480259795, 0.05766419938858292], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 17, 0, 0.0, 157.76470588235293, 137, 420, 142.0, 199.19999999999982, 420.0, 420.0, 0.10110682233152332, 0.07513895683036059, 0.05075088542812792], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 17, 0, 0.0, 205.1764705882353, 137, 425, 139.0, 421.8, 425.0, 425.0, 0.10110561968823785, 0.02725112405659536, 0.059537781906257255], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 17, 0, 0.0, 201.88235294117646, 135, 418, 139.0, 415.6, 418.0, 418.0, 0.10111223458038422, 0.027252906976744186, 0.059442934782608696], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/d513ee9a-0fd6-4312-8578-1ec9a88a3fcd", 3, 0, 0.0, 346.6666666666667, 243, 463, 334.0, 463.0, 463.0, 463.0, 0.018349409454839045, 0.02529614226602974, 0.011767036662120091], "isController": false}, {"data": ["goToProfile", 12, 0, 0.0, 288.5, 235, 435, 264.0, 414.9000000000001, 435.0, 435.0, 0.05917889286154605, 0.16606017291332759, 0.03825822956478856], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/871f2c0e-d485-4e6f-a50b-aaae50280ace", 1, 0, 0.0, 593.0, 593, 593, 593.0, 593.0, 593.0, 593.0, 1.6863406408094435, 0.5385091694772344, 1.0062052065767286], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/1c1f2020-cba4-4cca-abd8-cf1e830b663b", 3, 0, 0.0, 357.0, 263, 467, 341.0, 467.0, 467.0, 467.0, 0.018837003409497618, 0.025956066221485486, 0.012079718983304136], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 15, 0, 0.0, 195.13333333333335, 137, 476, 141.0, 433.40000000000003, 476.0, 476.0, 0.12277470841006753, 0.0912417510742787, 0.06162714855739718], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 15, 0, 0.0, 186.86666666666667, 137, 567, 140.0, 474.6, 567.0, 567.0, 0.12256904722993953, 0.04506966007517568, 0.06921640075992809], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 2, 0, 0.0, 813.0, 686, 940, 813.0, 940.0, 940.0, 940.0, 0.06359907145355677, 18.70023869526505, 0.0362713454383566], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 2, 0, 0.0, 1233.5, 1230, 1237, 1233.5, 1237.0, 1237.0, 1237.0, 0.06251758307023851, 56.253431140789594, 0.03559350676752837], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 2, 0, 0.0, 273.5, 138, 409, 273.5, 409.0, 409.0, 409.0, 0.06416426050689766, 0.11354066410009624, 0.035528452839268525], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=3d275f38-7db9-49c0-84ce-8bf13c5d82b5", 1, 0, 0.0, 660.0, 660, 660, 660.0, 660.0, 660.0, 660.0, 1.5151515151515151, 0.27373342803030304, 1.044625946969697], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 21, 0, 0.0, 155.66666666666666, 137, 456, 140.0, 147.2, 425.1999999999996, 456.0, 0.10507355148604022, 0.07808688738366856, 0.05274199752326628], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 21, 0, 0.0, 151.95238095238096, 136, 412, 139.0, 143.8, 385.1999999999996, 412.0, 0.10507670599537663, 0.028116227971419133, 0.05992655888798823], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 21, 0, 0.0, 158.8571428571429, 135, 554, 139.0, 144.0, 512.9999999999994, 554.0, 0.10507565447121928, 0.028321172494195822, 0.06177299217936915], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 21, 0, 0.0, 164.85714285714286, 134, 413, 140.0, 353.00000000000017, 412.2, 413.0, 0.10507618023066723, 0.02832131420279703, 0.06187591472567612], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 2, 0, 0.0, 138.5, 138, 139, 138.5, 139.0, 139.0, 139.0, 0.06472910868017347, 0.048104347368761735, 0.0363469116124021], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 16, 0, 0.0, 856.6250000000001, 135, 2105, 954.5, 1621.3000000000004, 2105.0, 2105.0, 0.08881882070810804, 49.95855916790643, 0.047445209889975686], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 15, 0, 0.0, 210.9333333333333, 136, 936, 140.0, 621.6000000000001, 936.0, 936.0, 0.12300123001230011, 7.409390695469455, 0.07160657544075441], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 16, 0, 0.0, 768.1249999999999, 137, 2233, 957.0, 1442.7000000000007, 2233.0, 2233.0, 0.08882029987953746, 16.331550739984124, 0.04753273860740872], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 15, 0, 0.0, 247.53333333333333, 136, 945, 139.0, 636.0000000000002, 945.0, 945.0, 0.12272850001227285, 2.4366241531733497, 0.07156765459700051], "isController": false}, {"data": ["deleteBooks", 12, 0, 0.0, 600.6666666666666, 447, 1211, 508.5, 1089.2000000000005, 1211.0, 1211.0, 0.05898139137102244, 0.010655817776991358, 0.04066490459759946], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/b2c22981-e047-47de-9d68-00fee09ac96f", 3, 0, 0.0, 416.3333333333333, 335, 479, 435.0, 479.0, 479.0, 479.0, 0.01852400711321873, 0.025536839233229598, 0.011879001957370084], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 21, 0, 0.0, 343.1428571428571, 278, 869, 283.0, 665.0000000000001, 851.3999999999997, 869.0, 0.10500000000000001, 0.1627294921875, 0.2361474609375], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/c176da17-9d98-43d6-ac01-fd9577a52ea8", 3, 0, 0.0, 544.3333333333334, 257, 1045, 331.0, 1045.0, 1045.0, 1045.0, 0.03073676014056945, 0.030826809242543777, 0.019710747876602156], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=3a3bf9fa-c070-48f1-90b3-f55316c50591", 1, 0, 0.0, 538.0, 538, 538, 538.0, 538.0, 538.0, 538.0, 1.858736059479554, 0.3358068076208178, 1.2815113847583641], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 21, 0, 0.0, 534.1428571428571, 146, 1010, 520.0, 949.8, 1003.9999999999999, 1010.0, 0.08626532750015405, 0.05298915136484072, 0.03900473303962043], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 16, 0, 0.0, 156.00000000000006, 136, 402, 138.5, 225.6000000000002, 402.0, 402.0, 0.08881832766191304, 0.06600658920968341, 0.04458263712717119], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 16, 0, 0.0, 225.5625, 134, 428, 141.0, 423.8, 428.0, 428.0, 0.08882079294762904, 0.10714441844585817, 0.04599338423875029], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=1c1f2020-cba4-4cca-abd8-cf1e830b663b", 1, 0, 0.0, 1211.0, 1211, 1211, 1211.0, 1211.0, 1211.0, 1211.0, 0.8257638315441783, 0.1491858484723369, 0.5693254541701073], "isController": false}, {"data": ["login", 21, 0, 0.0, 2581.571428571428, 1408, 5779, 2448.0, 3993.4000000000005, 5610.699999999997, 5779.0, 0.0881308701454579, 10.166656524622086, 0.14688888192351918], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 15, 0, 0.0, 160.53333333333336, 138, 419, 143.0, 254.60000000000008, 419.0, 419.0, 0.11722504864839518, 0.09490191926710899, 0.041669841511734224], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/d73ddc5e-2962-4e42-bf39-986f6636b4b3", 1, 0, 0.0, 242.0, 242, 242, 242.0, 242.0, 242.0, 242.0, 4.132231404958678, 1.3195699896694215, 2.46561854338843], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=eb20a84c-64f0-4495-b552-5aee58ae7ded", 1, 0, 0.0, 634.0, 634, 634, 634.0, 634.0, 634.0, 634.0, 1.5772870662460567, 0.28495908911671924, 1.0874654968454258], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/f6b0e756-d797-493e-b677-84a503a41ed6", 3, 0, 0.0, 332.0, 237, 522, 237.0, 522.0, 522.0, 522.0, 0.03924544098793857, 0.032717309365270404, 0.025167161050208005], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=76dabfe2-6458-438c-b03f-6b39c2f4787c", 1, 0, 0.0, 805.0, 805, 805, 805.0, 805.0, 805.0, 805.0, 1.2422360248447206, 0.22442740683229812, 0.8564635093167702], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 16, 0, 0.0, 1053.375, 278, 2385, 1116.0, 1804.0000000000007, 2385.0, 2385.0, 0.08874935518046627, 66.41100597740775, 0.18540728327130124], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/02fdeef7-f3c1-49fa-98c6-9b71947ceec3", 3, 0, 0.0, 576.6666666666666, 235, 998, 497.0, 998.0, 998.0, 998.0, 0.07172229128813236, 0.03245246903987759, 0.04599378705651716], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 17, 0, 0.0, 428.2941176470589, 278, 829, 290.0, 621.7999999999998, 829.0, 829.0, 0.10101850421306585, 0.15655895135364795, 0.2271929835963776], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 2, 0, 0.0, 1372.5, 1370, 1375, 1372.5, 1375.0, 1375.0, 1375.0, 0.06224905848299044, 74.4715152198948, 0.1403643320676025], "isController": false}, {"data": ["register", 21, 2, 9.523809523809524, 1021.095238095238, 420, 1858, 974.0, 1697.6000000000001, 1844.7999999999997, 1858.0, 0.08810129131321268, 0.0282691085407909, 0.03974882479170338], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 16, 0, 0.0, 142.875, 139, 149, 143.0, 146.9, 149.0, 149.0, 0.07130347203344133, 0.05535767604158775, 0.02534615607438735], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 15, 0, 0.0, 474.06666666666666, 277, 1351, 286.0, 1084.6000000000001, 1351.0, 1351.0, 0.12220656167765169, 9.92353879141784, 0.27276090846321177], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/3d275f38-7db9-49c0-84ce-8bf13c5d82b5", 3, 0, 0.0, 603.6666666666667, 306, 1137, 368.0, 1137.0, 1137.0, 1137.0, 0.02674392689993314, 0.02682227824827279, 0.017150239581011813], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=d009f1f4-9f05-456b-9b1d-14393162c261", 1, 0, 0.0, 460.0, 460, 460, 460.0, 460.0, 460.0, 460.0, 2.1739130434782608, 0.39274796195652173, 1.4988111413043477], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 16, 0, 0.0, 592.125, 280, 1390, 558.0, 1182.1000000000001, 1390.0, 1390.0, 0.0821793976250154, 12.400832981288778, 0.1821950951740149], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=f6b0e756-d797-493e-b677-84a503a41ed6", 1, 0, 0.0, 470.0, 470, 470, 470.0, 470.0, 470.0, 470.0, 2.127659574468085, 0.38439162234042556, 1.4669215425531916], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 8, 0, 0.0, 285.37500000000006, 140, 427, 297.0, 427.0, 427.0, 427.0, 0.04513450081242101, 0.033542338982668354, 0.022655403728109768], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 8, 0, 0.0, 197.87500000000003, 137, 551, 140.5, 551.0, 551.0, 551.0, 0.0451332276463586, 0.012076664428810797, 0.02574004389206389], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 8, 0, 0.0, 256.25, 136, 532, 140.5, 532.0, 532.0, 532.0, 0.04513501009895851, 0.01216529569073491, 0.02653444929645803], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 8, 0, 0.0, 308.74999999999994, 135, 413, 405.0, 413.0, 413.0, 413.0, 0.04513348227382483, 0.01216488389411685, 0.026577626768668334], "isController": false}, {"data": ["https://demoqa.com/books", 54, 0, 0.0, 1332.185185185185, 1067, 2031, 1130.0, 1818.5, 1986.25, 2031.0, 0.24476031619406774, 292.8184306217819, 0.4833060149847705], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 21, 2, 9.523809523809524, 1021.095238095238, 420, 1858, 974.0, 1697.6000000000001, 1844.7999999999997, 1858.0, 0.08852131466798184, 0.028403881659648193, 0.03993832751621837], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 5, 0, 0.0, 138.2, 138, 139, 138.0, 139.0, 139.0, 139.0, 0.029099882436474957, 0.00784332768795614, 0.017135965926947654], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 5, 0, 0.0, 138.4, 134, 140, 139.0, 140.0, 140.0, 140.0, 0.029099713076829063, 0.007843282040239083, 0.01710744850805771], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/d7d0c508-cbb9-4c0a-b7d4-82b341d827f3", 1, 0, 0.0, 372.0, 372, 372, 372.0, 372.0, 372.0, 372.0, 2.688172043010753, 0.858429939516129, 1.6039776545698925], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 16, 0, 0.0, 296.3125, 136, 1289, 139.0, 1051.0000000000002, 1289.0, 1289.0, 0.07579813062860337, 8.543287616598844, 0.043746772657719334], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 16, 0, 0.0, 293.375, 135, 971, 140.0, 964.0, 971.0, 971.0, 0.07579992609507206, 2.8038385260230623, 0.043821832273713536], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=d513ee9a-0fd6-4312-8578-1ec9a88a3fcd", 1, 0, 0.0, 586.0, 586, 586, 586.0, 586.0, 586.0, 586.0, 1.7064846416382253, 0.30830044795221845, 1.1765411689419796], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 16, 0, 0.0, 141.18750000000003, 138, 146, 141.5, 144.6, 146.0, 146.0, 0.07579669431666912, 0.05632937927244648, 0.0380463875769218], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 5, 0, 0.0, 138.4, 137, 142, 137.0, 142.0, 142.0, 142.0, 0.029099543719154485, 0.0077864013467268825, 0.01659583352733029], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 16, 0, 0.0, 155.56250000000003, 136, 403, 139.0, 221.7000000000002, 403.0, 403.0, 0.07579884880498378, 0.03451290356965203, 0.04243329109126655], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 5, 0, 0.0, 139.4, 136, 145, 138.0, 145.0, 145.0, 145.0, 0.02909835827062637, 0.02162485414447917, 0.014606011866310503], "isController": false}, {"data": ["deleteAccount", 12, 0, 0.0, 679.9166666666666, 463, 1258, 509.5, 1221.7, 1258.0, 1258.0, 0.059074596446663026, 0.010672656584602206, 0.04020995480793372], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 5, 0, 0.0, 141.8, 140, 146, 141.0, 146.0, 146.0, 146.0, 0.030323245800230457, 0.023867711049790772, 0.01077896628055067], "isController": false}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 21, 0, 0.0, 1535.2380952380952, 857, 3969, 1217.0, 2904.4000000000005, 3876.299999999999, 3969.0, 0.08729122847855546, 0.04518003036487733, 0.04015055528652307], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 5, 0, 0.0, 279.6, 274, 288, 279.0, 288.0, 288.0, 288.0, 0.029074838634645578, 0.045060321204279816, 0.0653899935308484], "isController": false}, {"data": ["addBook", 60, 1, 1.6666666666666667, 1347.2666666666667, 708, 3614, 1115.5, 2196.2, 2881.699999999998, 3614.0, 0.26856211841799005, 81.29190862901277, 0.9789841050391205], "isController": true}, {"data": ["https://demoqa.com/books-0", 54, 0, 0.0, 248.3703703703704, 137, 595, 143.0, 567.0, 572.0, 595.0, 0.24580761457366038, 0.18267538543999562, 0.11882301681050965], "isController": false}, {"data": ["https://demoqa.com/books-3", 54, 0, 0.0, 812.2407407407408, 666, 1131, 703.5, 1011.0, 1096.0, 1131.0, 0.24569689193431704, 72.24304413330422, 0.12356826108024734], "isController": false}, {"data": ["https://demoqa.com/books-1", 54, 0, 0.0, 213.22222222222223, 136, 427, 141.5, 415.5, 421.75, 427.0, 0.24633238449748196, 0.4358928522553098, 0.11979836667943945], "isController": false}, {"data": ["https://demoqa.com/books-2", 54, 0, 0.0, 1077.4259259259256, 929, 1668, 976.0, 1371.0, 1426.0, 1668.0, 0.24543446445290842, 220.84236254249652, 0.12319659641483878], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 16, 0, 0.0, 145.62499999999997, 138, 192, 143.0, 159.10000000000002, 192.0, 192.0, 0.0820681165367255, 0.06131065346737792, 0.029172650800164134], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 174, 1, 0.5747126436781609, 228.03448275862073, 137, 2248, 145.5, 361.0, 453.5, 1664.5, 0.7299300693433566, 1.4697782011523666, 0.3546086274378196], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 8, 0, 0.0, 142.25, 138, 147, 141.5, 147.0, 147.0, 147.0, 0.04670878241881429, 0.036171937947382556, 0.016603512500437893], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/acecf18a-ceec-40a7-a874-9427e5af78a7", 3, 0, 0.0, 400.33333333333337, 228, 736, 237.0, 736.0, 736.0, 736.0, 0.03337895123335225, 0.02782665823848148, 0.02140512172190883], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 17, 0, 0.0, 159.05882352941174, 137, 415, 143.0, 206.19999999999982, 415.0, 415.0, 0.0977236146240515, 0.07930500366463554, 0.034737691135893305], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/eb20a84c-64f0-4495-b552-5aee58ae7ded", 3, 0, 0.0, 363.6666666666667, 246, 592, 253.0, 592.0, 592.0, 592.0, 0.01882376563156871, 0.025950080550030435, 0.012071229913473425], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=b2c22981-e047-47de-9d68-00fee09ac96f", 1, 0, 0.0, 465.0, 465, 465, 465.0, 465.0, 465.0, 465.0, 2.150537634408602, 0.3885248655913978, 1.4826948924731183], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/5e5751e3-2e6c-4277-92e1-1d2fa3089658", 1, 0, 0.0, 296.0, 296, 296, 296.0, 296.0, 296.0, 296.0, 3.3783783783783785, 1.0788376266891893, 2.0158097550675675], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 8, 0, 0.0, 630.875, 283, 964, 714.5, 964.0, 964.0, 964.0, 0.045097099692776005, 0.06989169649651907, 0.10142443417232729], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/84045f2d-b12a-485d-92bd-78bea034e2c7", 1, 0, 0.0, 937.0, 937, 937, 937.0, 937.0, 937.0, 937.0, 1.0672358591248667, 0.3408067636072572, 0.6367979589114194], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=c176da17-9d98-43d6-ac01-fd9577a52ea8", 1, 0, 0.0, 479.0, 479, 479, 479.0, 479.0, 479.0, 479.0, 2.08768267223382, 0.37716923277661796, 1.4393593423799582], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 16, 0, 0.0, 491.0, 278, 1427, 286.0, 1198.1000000000001, 1427.0, 1427.0, 0.07574645766956555, 11.43010532604116, 0.16793300344172968], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=02fdeef7-f3c1-49fa-98c6-9b71947ceec3", 1, 0, 0.0, 453.0, 453, 453, 453.0, 453.0, 453.0, 453.0, 2.207505518763797, 0.3988169150110375, 1.5219715783664458], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e84ee0ed-4282-4703-875b-68bf2098a28a", 1, 0, 0.0, 324.0, 324, 324, 324.0, 324.0, 324.0, 324.0, 3.0864197530864197, 0.9856047453703703, 1.841603973765432], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/3a3bf9fa-c070-48f1-90b3-f55316c50591", 3, 0, 0.0, 339.6666666666667, 238, 477, 304.0, 477.0, 477.0, 477.0, 0.028367989560579843, 0.02348300698325343, 0.018191712055449963], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 21, 0, 0.0, 182.66666666666663, 140, 416, 144.0, 414.6, 415.9, 416.0, 0.10992232155943134, 0.09113676855855195, 0.03907395024182911], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 16, 0, 0.0, 161.06249999999997, 138, 440, 142.0, 241.9000000000002, 440.0, 440.0, 0.08671710711730657, 0.06732431656079953, 0.030825221670605068], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/d009f1f4-9f05-456b-9b1d-14393162c261", 3, 0, 0.0, 831.0, 288, 1258, 947.0, 1258.0, 1258.0, 1258.0, 0.017943549592980484, 0.02473663168172928, 0.011506768456436053], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/76dabfe2-6458-438c-b03f-6b39c2f4787c", 3, 0, 0.0, 342.0, 269, 486, 271.0, 486.0, 486.0, 486.0, 0.01626827469524099, 0.022427129991648954, 0.010432454801310139], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 16, 0, 0.0, 175.43750000000003, 138, 425, 140.0, 418.0, 425.0, 425.0, 0.08223980097968163, 0.06111766459525168, 0.041280525101129256], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 16, 0, 0.0, 207.5625, 138, 413, 141.5, 412.3, 413.0, 413.0, 0.08223895556526432, 0.03744522757060985, 0.04603855593533962], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 16, 0, 0.0, 379.81249999999994, 138, 1250, 405.5, 1038.6000000000001, 1250.0, 1250.0, 0.08223980097968163, 9.26933510727154, 0.04746457263573422], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 16, 0, 0.0, 379.62499999999994, 136, 987, 410.0, 963.2, 987.0, 987.0, 0.08224106913389874, 3.0420963441274735, 0.04754561809303521], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 2, 66.66666666666667, 0.15772870662460567], "isController": false}, {"data": ["401/Unauthorized", 1, 33.333333333333336, 0.07886435331230283], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1268, 3, "406/Not Acceptable", 2, "401/Unauthorized", 1, "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 21, 2, "406/Not Acceptable", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 174, 1, "401/Unauthorized", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
